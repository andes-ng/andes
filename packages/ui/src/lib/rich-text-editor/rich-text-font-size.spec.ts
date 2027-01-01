import {
  andesChannelWrite,
  ANDES_CHANNEL_NOTIFICATION,
} from './rich-text-channel';
import { insertText, splitBlock } from './rich-text-commands';
import { fontSizeAt, setFontSize } from './rich-text-document';
import {
  andesRichTextToInlineHtml,
  andesRichTextToPlainText,
} from './rich-text-export';
import {
  andesRichTextFindMatches,
  andesRichTextReplaceAll,
} from './rich-text-find';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import {
  AndesRichTextState,
  caret,
  createState,
  paragraph,
} from './rich-text-model';

const sizes = (state: AndesRichTextState) =>
  state.blocks.flatMap((block) =>
    block.runs.map((run) => `${run.text}:${run.fontSize ?? '-'}`),
  );

const selecting = (text: string, from: number, to: number) =>
  createState([paragraph(text)], {
    anchor: { index: 0, offset: from },
    focus: { index: 0, offset: to },
  });

describe('text size', () => {
  it('sizes the selection and takes the size off with the default', () => {
    const big = setFontSize(selecting('hello world', 0, 5), 24);
    expect(sizes(big)).toEqual(['hello:24', ' world:-']);
    expect(sizes(setFontSize(big, null))).toEqual(['hello world:-']);
  });

  it('reports the size of the selection, none for a mix and null for the default', () => {
    const big = setFontSize(selecting('hello world', 0, 5), 24);
    expect(fontSizeAt(big)).toBe(24);
    expect(
      fontSizeAt({
        ...big,
        selection: {
          anchor: { index: 0, offset: 0 },
          focus: { index: 0, offset: 11 },
        },
      }),
    ).toBeUndefined();
    expect(fontSizeAt(createState([paragraph('x')], caret(0, 1)))).toBeNull();
  });

  it('carries a size chosen at a caret into the text typed next', () => {
    let state = setFontSize(createState([paragraph('ab')], caret(0, 2)), 18);
    expect(fontSizeAt(state)).toBe(18);
    state = insertText(insertText(state, 'c'), 'd');
    expect(sizes(state)).toEqual(['ab:-', 'cd:18']);
    state = insertText(setFontSize(state, null), 'e');
    expect(sizes(state)).toEqual(['ab:-', 'cd:18', 'e:-']);
  });

  it('forgets a chosen size once the caret moves', () => {
    const chosen = setFontSize(createState([paragraph('ab')], caret(0, 2)), 18);
    const moved = insertText({ ...chosen, selection: caret(0, 1) }, 'x');
    expect(sizes(moved)).toEqual(['axb:-']);
  });

  describe('across Enter', () => {
    const big = (type: 'paragraph' | 'list-item' | 'heading') =>
      createState(
        [
          {
            ...paragraph('ab'),
            type,
            ...(type === 'list-item' ? { list: 'bullet' as const } : {}),
            ...(type === 'heading' ? { level: 2 as const } : {}),
            runs: [{ text: 'ab', marks: [], fontSize: 24 }],
          },
        ],
        caret(0, 2),
      );

    it.each(['paragraph', 'list-item'] as const)(
      'keeps typing at the same size on the new %s',
      (type) => {
        const typed = insertText(splitBlock(big(type)), 'c');
        expect(sizes(typed)).toEqual(['ab:24', 'c:24']);
      },
    );

    it('keeps a size chosen at the caret and not yet typed with', () => {
      const chosen = setFontSize(
        createState([paragraph('ab')], caret(0, 2)),
        18,
      );
      const typed = insertText(splitBlock(splitBlock(chosen)), 'c');
      expect(sizes(typed)).toEqual(['ab:-', 'c:18']);
    });

    it('keeps it when an empty list item leaves the list', () => {
      const out = splitBlock(splitBlock(big('list-item')));
      expect(out.blocks[1]?.type).toBe('paragraph');
      expect(sizes(insertText(out, 'c'))).toEqual(['ab:24', 'c:24']);
    });

    it('does not carry the size of a heading into the line after it', () => {
      const typed = insertText(splitBlock(big('heading')), 'c');
      expect(sizes(typed)).toEqual(['ab:24', 'c:-']);
    });
  });

  it('survives find and replace', () => {
    const big = setFontSize(selecting('hello world', 0, 5), 24);
    const matches = andesRichTextFindMatches(big.blocks, 'hello');
    expect(sizes(andesRichTextReplaceAll(big, matches, 'bye', {}))).toEqual([
      'bye:24',
      ' world:-',
    ]);
  });
});

describe('text size in and out of the editor', () => {
  const read = (style: string) =>
    andesRichTextFromHtml(`<p><span style="${style}">x</span></p>`)[0]?.runs[0]
      ?.fontSize;

  it('writes and reads it as pixels, also converting points', () => {
    const html = '<p><span style="font-size:24px">x</span></p>';
    expect(andesRichTextToHtml(andesRichTextFromHtml(html))).toBe(html);
    expect(read('font-size: 12pt')).toBe(16);
  });

  it('holds a pasted size to its range', () => {
    expect(read('font-size:2px')).toBe(8);
    expect(read('font-size:9999px')).toBe(96);
  });

  it('accepts no other value and no other style', () => {
    const write = (style: string) =>
      andesRichTextToHtml(
        andesRichTextFromHtml(`<p><span style="${style}">x</span></p>`),
      );
    for (const bad of [
      'font-size:2em',
      'font-size:150%',
      'font-size:large',
      'font-size:calc(1px + 99px)',
      'font-size:var(--x)',
      'font-size:expression(alert(1))',
      'font-size:-20px',
      'font-size:1.2.3px',
      'font-family:Comic Sans MS',
      'position:fixed',
    ]) {
      expect(write(bad)).toBe('<p>x</p>');
    }
    expect(write('font-size:12px;}<script>;position:fixed')).toBe(
      '<p><span style="font-size:12px">x</span></p>',
    );
  });

  it('keeps it in JSON, as a number in range only', () => {
    const blocks = andesRichTextFromHtml(
      '<p><span style="font-size:20px">x</span></p>',
    );
    expect(
      andesRichTextFromJson(JSON.stringify(andesRichTextToJson(blocks)))?.[0]
        ?.runs[0]?.fontSize,
    ).toBe(20);
    const hostile = (fontSize: unknown) =>
      andesRichTextFromJson(
        JSON.stringify({
          version: 1,
          blocks: [{ type: 'paragraph', runs: [{ text: 'x', fontSize }] }],
        }),
      )?.[0]?.runs[0]?.fontSize;
    expect(hostile('20px;color:red')).toBeUndefined();
    expect(hostile(100000)).toBe(96);
  });

  it('writes it inline for email and drops it from plain text', () => {
    const blocks = andesRichTextFromHtml(
      '<p><span style="font-size:20px">x</span></p>',
    );
    expect(andesRichTextToInlineHtml(blocks)).toContain('font-size:20px');
    expect(andesRichTextToPlainText(blocks)).toBe('x');
  });

  it('is removed by a channel that cannot carry it', () => {
    const message = andesChannelWrite(ANDES_CHANNEL_NOTIFICATION, {
      body: '<p><span style="font-size:20px">x</span></p>',
      title: 't',
    });
    expect(message.fields['body']).toBe('<p>x</p>');
    expect(message.issues).toHaveLength(1);
  });
});
