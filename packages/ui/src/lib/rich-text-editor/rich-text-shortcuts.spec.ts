import { outline, rawState, show, stateOf } from '../../testing/rich-text-kit';
import { insertText } from './rich-text-commands';
import { ANDES_RICH_TEXT_FULL_POLICY } from './rich-text-model';
import {
  autoLinkWord,
  blockShortcutOnEnter,
  blockShortcutOnSpace,
  inlineShortcut,
} from './rich-text-shortcuts';
import { present } from './present';

const policy = ANDES_RICH_TEXT_FULL_POLICY;

describe('block shortcuts on Space', () => {
  it.each([
    ['#‸', ['h1:']],
    ['##‸', ['h2:']],
    ['###‸', ['h3:']],
    ['>‸', ['quote:']],
    ['-‸', ['bullet:']],
    ['*‸', ['bullet:']],
    ['+‸', ['bullet:']],
    ['1.‸', ['ordered:']],
    ['12)‸', ['ordered:']],
    ['[]‸', ['task:']],
    ['[ ]‸', ['task:']],
    ['[x]‸', ['task+:']],
  ])('%s', (typed, expected) => {
    const next = blockShortcutOnSpace(rawState(typed), policy);

    expect(next && outline(next)).toEqual(expected);
  });

  it('puts the caret in the new empty block', () => {
    const next = blockShortcutOnSpace(rawState('##‸'), policy);

    expect(next?.selection.focus).toEqual({ index: 0, offset: 0 });
  });

  it('makes a bullet into a task when [] follows it', () => {
    const next = blockShortcutOnSpace(stateOf('- \\[]‸'), policy);

    expect(next && outline(next)).toEqual(['task:']);
  });

  it('does nothing when the prefix is not alone, or the block is not a paragraph', () => {
    expect(blockShortcutOnSpace(rawState('a #‸'), policy)).toBeNull();
    expect(blockShortcutOnSpace(rawState('#‸ tail'), policy)).toBeNull();
    expect(blockShortcutOnSpace(rawState('# h‸'), policy)).toBeNull();
    expect(blockShortcutOnSpace(rawState('####‸'), policy)).toBeNull();
    expect(blockShortcutOnSpace(rawState('⟦#⟧'), policy)).toBeNull();
  });

  it('respects the policy', () => {
    expect(
      blockShortcutOnSpace(rawState('#‸'), {
        ...policy,
        headingLevels: [2, 3],
      }),
    ).toBeNull();
    expect(
      blockShortcutOnSpace(rawState('-‸'), { ...policy, bullet: false }),
    ).toBeNull();
    expect(
      blockShortcutOnSpace(rawState('>‸'), { ...policy, quote: false }),
    ).toBeNull();
    expect(
      blockShortcutOnSpace(rawState('1.‸'), { ...policy, ordered: false }),
    ).toBeNull();
  });
});

describe('block shortcuts on Enter', () => {
  it.each(['---', '***', '___'])(
    '%s makes a divider and a paragraph after it',
    (typed) => {
      const next = blockShortcutOnEnter(rawState(`${typed}‸`), policy);

      expect(next && outline(next)).toEqual(['divider:', 'paragraph:']);
      expect(next?.selection.focus).toEqual({ index: 1, offset: 0 });
    },
  );

  it('opens a code block, with the language typed after the fence', () => {
    const plain = blockShortcutOnEnter(rawState('```‸'), policy);
    const typed = blockShortcutOnEnter(rawState('```ts‸'), policy);

    expect(plain && outline(plain)).toEqual(['code:']);
    expect(present(typed?.blocks[0]).language).toBe('ts');
  });

  it('does nothing for other text, a bad language or a forbidden block', () => {
    expect(blockShortcutOnEnter(rawState('--‸'), policy)).toBeNull();
    expect(blockShortcutOnEnter(rawState('```<script>‸'), policy)).toBeNull();
    expect(
      blockShortcutOnEnter(rawState('---‸'), { ...policy, divider: false }),
    ).toBeNull();
    expect(
      blockShortcutOnEnter(rawState('```‸'), { ...policy, code: false }),
    ).toBeNull();
  });
});

describe('inline shortcuts', () => {
  const type = (before: string, char: string) =>
    inlineShortcut(insertText(rawState(before), char), policy);

  it('makes **text** bold and carries on without the mark', () => {
    const next = type('say **hello*‸', '*');

    expect(next && show(next)).toBe('say **hello‸**');
    expect(next?.pending).toEqual([]);
    expect(present(next?.blocks[0]).runs.map((r) => [r.text, r.marks])).toEqual(
      [
        ['say ', []],
        ['hello', ['bold']],
      ],
    );
  });

  it.each([
    ['a *word*', 'italic', 'word'],
    ['a ~~word~~', 'strike', 'word'],
    ['a `word`', 'code', 'word'],
    ['a __word__', 'bold', 'word'],
    ['a _word_', 'italic', 'word'],
  ])('%s', (text, mark, inner) => {
    const next = type(`${text.slice(0, -1)}‸`, text.slice(-1));

    expect(
      present(next?.blocks[0]).runs.find((r) => r.text === inner)?.marks,
    ).toContain(mark);
  });

  it('leaves text that merely contains the marker', () => {
    expect(type('2 * 3 *‸', '*')).toBeNull();
    expect(type('snake_case_‸', '_')).toBeNull();
    expect(type('**‸', '*')).toBeNull();
    expect(type('* a*‸', '*')).toBeNull();
  });

  it('respects the allowed marks', () => {
    const state = insertText(rawState('**a*‸'), '*');

    expect(inlineShortcut(state, { ...policy, marks: ['italic'] })).toBeNull();
  });

  it('does not format inside code', () => {
    const next = inlineShortcut(insertText(stateOf('`a **b*‸`'), '*'), policy);

    expect(next).toBeNull();
  });

  it('turns [label](url) into a link when the closing parenthesis is typed', () => {
    const next = type('see [docs](https://x.example‸', ')');

    expect(present(next?.blocks[0]).runs.map((r) => [r.text, r.href])).toEqual([
      ['see ', undefined],
      ['docs', 'https://x.example'],
    ]);
  });

  it('refuses an unsafe link target', () => {
    expect(type('[x](javascript:alert(1)‸', ')')).toBeNull();
    expect(type('[](https://x.example‸', ')')).toBeNull();
    expect(
      inlineShortcut(insertText(rawState('[x](https://x.example‸'), ')'), {
        ...policy,
        links: false,
      }),
    ).toBeNull();
  });
});

describe('autoLinkWord', () => {
  it.each([
    ['go to https://example.com‸', 'https://example.com'],
    ['http://example.com/a?b=1‸', 'http://example.com/a?b=1'],
    ['see www.example.com‸', 'https://www.example.com'],
    ['mail me@example.com‸', 'mailto:me@example.com'],
  ])('%s', (text, href) => {
    const next = autoLinkWord(rawState(text), policy);

    expect(present(next?.blocks[0]).runs.some((r) => r.href === href)).toBe(
      true,
    );
  });

  it('leaves trailing punctuation out of the link', () => {
    const next = autoLinkWord(rawState('(https://example.com).‸'), policy);

    expect(next).toBeNull();
    const dotted = autoLinkWord(rawState('https://example.com.‸'), policy);

    expect(
      present(dotted?.blocks[0]).runs.map((r) => [r.text, r.href]),
    ).toEqual([
      ['https://example.com', 'https://example.com'],
      ['.', undefined],
    ]);
  });

  it('ignores plain words, existing links, code and a disabled policy', () => {
    expect(autoLinkWord(rawState('hello‸'), policy)).toBeNull();
    expect(autoLinkWord(rawState('example.com‸'), policy)).toBeNull();
    expect(
      autoLinkWord(
        stateOf('[https://example.com](https://example.com)‸'),
        policy,
      ),
    ).toBeNull();
    expect(
      autoLinkWord(rawState('https://example.com‸'), {
        ...policy,
        links: false,
      }),
    ).toBeNull();
    expect(autoLinkWord(rawState('https://‸'), policy)).toBeNull();
  });
});
