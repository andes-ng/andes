import { outline } from '../../testing/rich-text-kit';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import {
  andesRichTextFromMarkdown,
  andesRichTextToMarkdown,
} from './rich-text-markdown';
import {
  makeBlock,
  makeRun,
  paragraph,
  type AndesRichTextBlock,
} from './rich-text-model';
import { present } from './present';

const parse = (md: string) => andesRichTextFromMarkdown(md);
const lines = (md: string) =>
  outline({
    blocks: parse(md),
    selection: {
      anchor: { index: 0, offset: 0 },
      focus: { index: 0, offset: 0 },
    },
    pending: null,
  });

describe('reading Markdown', () => {
  it('reads blocks', () => {
    expect(
      lines(
        '# One\n\n## Two\n\n###### Six\n\ntext\n\n> quote\n\n---\n\n```ts\ncode\n```',
      ),
    ).toEqual([
      'h1:One',
      'h2:Two',
      'h3:Six',
      'paragraph:text',
      'quote:quote',
      'divider:',
      'code:code',
    ]);
    expect(present(parse('```ts\nx\n```')[0]).language).toBe('ts');
  });

  it('reads lists, nested by indentation of any width', () => {
    expect(lines('- a\n  - b\n    - c\n- d')).toEqual([
      'bullet:a',
      'bullet@1:b',
      'bullet@2:c',
      'bullet:d',
    ]);
    expect(lines('- a\n    - b\n- c')).toEqual([
      'bullet:a',
      'bullet@1:b',
      'bullet:c',
    ]);
    expect(lines('1. a\n2. b\n   1. c')).toEqual([
      'ordered:a',
      'ordered:b',
      'ordered@1:c',
    ]);
    expect(lines('- [ ] todo\n- [x] done')).toEqual([
      'task:todo',
      'task+:done',
    ]);
  });

  it('joins the lines of a paragraph and honours hard breaks', () => {
    expect(lines('one\ntwo\n\nthree\\\nfour')).toEqual([
      'paragraph:one two',
      'paragraph:three\nfour',
    ]);
  });

  it('reads a quote as one block per paragraph', () => {
    expect(lines('> a\n>\n> b')).toEqual(['quote:a', 'quote:b']);
  });

  it('reads inline marks and links', () => {
    const runs = present(
      parse('**b** *i* ~~s~~ `c` <u>u</u> [l](https://x.example) ***bi***')[0],
    ).runs;

    expect(
      runs
        .filter((r) => r.text.trim() !== '')
        .map((r) => [r.text, r.marks, r.href]),
    ).toEqual([
      ['b', ['bold'], undefined],
      ['i', ['italic'], undefined],
      ['s', ['strike'], undefined],
      ['c', ['code'], undefined],
      ['u', ['underline'], undefined],
      ['l', [], 'https://x.example'],
      ['bi', ['bold', 'italic'], undefined],
    ]);
  });

  it('leaves unmatched markers and escaped characters as text', () => {
    expect(
      present(parse('2 * 3 and snake_case_name and \\*literal\\*')[0]).runs,
    ).toEqual([makeRun('2 * 3 and snake_case_name and *literal*')]);
  });

  it('refuses an unsafe link and keeps the text', () => {
    expect(
      present(parse('[x](javascript:alert(1))')[0]).runs.every(
        (r) => r.href === undefined,
      ),
    ).toBe(true);
  });

  it('keeps raw HTML as literal text', () => {
    expect(
      present(present(parse('<script>alert(1)</script>')[0]).runs[0]).text,
    ).toBe('<script>alert(1)</script>');
  });

  it('always returns a block', () => {
    expect(parse('')).toHaveLength(1);
  });
});

describe('writing Markdown', () => {
  it('writes an empty document as an empty string', () => {
    expect(andesRichTextToMarkdown([paragraph()])).toBe('');
  });

  it('writes blocks', () => {
    const blocks: AndesRichTextBlock[] = [
      makeBlock('heading', [makeRun('Title')], { level: 2 }),
      paragraph('text'),
      makeBlock('quote', [makeRun('q1')]),
      makeBlock('quote', [makeRun('q2')]),
      makeBlock('list-item', [makeRun('a')], { list: 'bullet' }),
      makeBlock('list-item', [makeRun('b')], { list: 'bullet', depth: 1 }),
      makeBlock('list-item', [makeRun('c')], { list: 'ordered' }),
      makeBlock('list-item', [makeRun('d')], { list: 'task', checked: true }),
      makeBlock('divider'),
      makeBlock('code', [makeRun('x = 1')], { language: 'py' }),
    ];

    expect(andesRichTextToMarkdown(blocks)).toBe(
      '## Title\n\ntext\n\n> q1\n>\n> q2\n\n- a\n    - b\n\n1. c\n\n- [x] d\n\n---\n\n```py\nx = 1\n```',
    );
  });

  it('writes marks and links, keeping spaces outside the delimiters', () => {
    const blocks = [
      makeBlock('paragraph', [
        makeRun('a '),
        makeRun('bold ', ['bold']),
        makeRun('plain'),
        makeRun(' ', []),
        makeRun('both', ['bold', 'italic']),
        makeRun(' link', [], 'https://x.example'),
      ]),
    ];

    expect(andesRichTextToMarkdown(blocks)).toBe(
      'a **bold** plain ***both*** [link](https://x.example)',
    );
  });

  it('escapes what would be read back as Markdown', () => {
    const md = andesRichTextToMarkdown([
      paragraph('1. not a list'),
      paragraph('# not a heading'),
      paragraph('*stars* and _under_ and [brackets] and `ticks` and <tag>'),
    ]);

    expect(md).toBe(
      '1\\. not a list\n\n\\# not a heading\n\n\\*stars\\* and \\_under\\_ and \\[brackets\\] and \\`ticks\\` and \\<tag\\>',
    );
  });

  it('writes code spans around backticks and a longer fence around fences', () => {
    expect(
      andesRichTextToMarkdown([
        makeBlock('paragraph', [makeRun('a`b', ['code'])]),
      ]),
    ).toBe('``a`b``');
    expect(
      andesRichTextToMarkdown([makeBlock('code', [makeRun('```\nx\n```')])]),
    ).toBe('````\n```\nx\n```\n````');
  });

  it('writes line breaks as backslash and newline', () => {
    expect(
      andesRichTextToMarkdown([makeBlock('paragraph', [makeRun('a\nb')])]),
    ).toBe('a\\\nb');
  });
});

describe('round trips', () => {
  const documents = [
    '# Heading\n\nA paragraph with **bold**, *italic*, ~~strike~~, `code` and a [link](https://example.com).',
    '- one\n    - two\n        - three\n- four\n\n1. first\n2. second\n\n- [ ] open\n- [x] closed',
    '> quoted\n>\n> twice\n\n```js\nconst a = 1;\n```\n\n---\n\nlast',
    'Plain \\*escaped\\* text\n\n\\# not a heading\n\n1\\. not a list',
    '***both*** and <u>underlined</u>',
  ];

  it.each(documents)('Markdown -> model -> Markdown keeps %j', (md) => {
    expect(andesRichTextToMarkdown(parse(md))).toBe(md);
  });

  it.each(documents)('model -> HTML -> model keeps the content of %j', (md) => {
    const blocks = parse(md);
    const again = andesRichTextFromHtml(andesRichTextToHtml(blocks));
    const shape = (list: AndesRichTextBlock[]) =>
      list.map((b) => ({ ...b, id: 'x' }));

    expect(shape(again)).toEqual(shape(blocks));
  });
});
