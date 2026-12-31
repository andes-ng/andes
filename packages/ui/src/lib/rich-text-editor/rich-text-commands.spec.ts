import { outline, show, stateOf } from '../../testing/rich-text-kit';
import {
  activeMarks,
  canIndent,
  clearFormatting,
  currentBlockKey,
  deleteBackward,
  deleteForward,
  deleteSelection,
  indentList,
  insertDivider,
  insertFragment,
  insertLineBreak,
  insertText,
  isBlockKindActive,
  isMarkActive,
  linkAtSelection,
  outdentList,
  removeLink,
  selectAll,
  setBlockKind,
  setChecked,
  setLink,
  splitBlock,
  toggleBlockKind,
  toggleMark,
  selectedText,
} from './rich-text-commands';
import { makeBlock, paragraph, plainTextToBlocks } from './rich-text-model';
import { present } from './present';

describe('insertText', () => {
  it('types at the caret', () => {
    expect(show(insertText(stateOf('Hel‸lo'), 'XY'))).toBe('HelXY‸lo');
  });

  it('replaces the selection', () => {
    expect(show(insertText(stateOf('a ⟦b c⟧ d'), 'Z'))).toBe('a Z‸ d');
  });

  it('replaces a selection that spans blocks', () => {
    expect(show(insertText(stateOf('one ⟦two\n\nthree⟧ four'), 'Z'))).toBe(
      'one Z‸ four',
    );
  });

  it('carries the marks of the text before the caret', () => {
    expect(show(insertText(stateOf('**bold‸**'), '!'))).toBe('**bold!‸**');
  });

  it('does not extend a link past its edge, but does inside it', () => {
    expect(show(insertText(stateOf('[link](https://x.example)‸'), 'x'))).toBe(
      '[link](https://x.example)x‸',
    );
    expect(show(insertText(stateOf('[li‸nk](https://x.example)'), 'x'))).toBe(
      '[lix‸nk](https://x.example)',
    );
  });

  it('uses the marks chosen with a bare caret', () => {
    const bold = toggleMark(stateOf('ab‸'), 'bold');

    expect(show(insertText(bold, 'c'))).toBe('ab**c‸**');
  });

  it('types plain text in code blocks, whatever the caret carries', () => {
    const state = setBlockKind(stateOf('a‸'), 'code');

    expect(outline(insertText(toggleMark(state, 'bold'), 'b'))).toEqual([
      'code:ab',
    ]);
  });

  it('turns pasted line breaks into blocks', () => {
    expect(outline(insertText(stateOf('a‸'), 'b\nc'))).toEqual([
      'paragraph:ab',
      'paragraph:c',
    ]);
  });

  it('ignores an empty string', () => {
    const state = stateOf('a‸');

    expect(insertText(state, '')).toBe(state);
  });

  it('writes after a divider into a new paragraph', () => {
    const state = stateOf('a\n\n---\n\nb');
    const onDivider = {
      ...state,
      selection: {
        anchor: { index: 1, offset: 0 },
        focus: { index: 1, offset: 0 },
      },
    };

    expect(outline(insertText(onDivider, 'x'))).toEqual([
      'paragraph:a',
      'divider:',
      'paragraph:x',
      'paragraph:b',
    ]);
  });
});

describe('splitBlock (Enter)', () => {
  it('splits a paragraph in two', () => {
    expect(show(splitBlock(stateOf('Hello‸ world')))).toBe('Hello\n\n‸ world');
  });

  it('keeps the format on both halves', () => {
    expect(show(splitBlock(stateOf('**bo‸ld**')))).toBe('**bo**\n\n**‸ld**');
  });

  it('continues a list with the same kind and depth, unchecked', () => {
    const state = stateOf('- [x] done‸');
    const next = splitBlock(state);

    expect(outline(next)).toEqual(['task+:done', 'task:']);
  });

  it('leaves the list on an empty item, one level at a time', () => {
    expect(outline(splitBlock(stateOf('- a\n    - ‸')))).toEqual([
      'bullet:a',
      'bullet:',
    ]);
    expect(outline(splitBlock(stateOf('- a\n- ‸')))).toEqual([
      'bullet:a',
      'paragraph:',
    ]);
  });

  it('continues a quote and leaves it on an empty line', () => {
    expect(outline(splitBlock(stateOf('> quote‸')))).toEqual([
      'quote:quote',
      'quote:',
    ]);
    expect(outline(splitBlock(stateOf('> a\n>\n> ‸')))).toEqual([
      'quote:a',
      'paragraph:',
    ]);
  });

  it('starts a paragraph after a heading', () => {
    expect(outline(splitBlock(stateOf('# Title‸')))).toEqual([
      'h1:Title',
      'paragraph:',
    ]);
  });

  it('splits a heading in the middle into two headings', () => {
    expect(outline(splitBlock(stateOf('# Ti‸tle')))).toEqual([
      'h1:Ti',
      'h1:tle',
    ]);
  });

  it('puts a line break in code, and leaves it on a blank last line', () => {
    const code = setBlockKind(stateOf('ab‸'), 'code');
    const broken = splitBlock(code);

    expect(outline(broken)).toEqual(['code:ab\n']);
    expect(outline(splitBlock(broken))).toEqual(['code:ab', 'paragraph:']);
  });

  it('adds a paragraph after a divider', () => {
    const state = {
      ...stateOf('---\n\na'),
      selection: {
        anchor: { index: 0, offset: 0 },
        focus: { index: 0, offset: 0 },
      },
    };

    expect(outline(splitBlock(state))).toEqual([
      'divider:',
      'paragraph:',
      'paragraph:a',
    ]);
  });

  it('carries the marks to the new line when the caret ends a marked line', () => {
    const next = splitBlock(stateOf('**bold‸**'));

    expect(activeMarks(next)).toEqual(['bold']);
  });

  it('deletes the selection first', () => {
    expect(show(splitBlock(stateOf('a⟦bc⟧d')))).toBe('a\n\n‸d');
  });
});

describe('insertLineBreak (Shift+Enter)', () => {
  it('adds a line break inside the block', () => {
    expect(outline(insertLineBreak(stateOf('a‸b')))).toEqual([
      'paragraph:a\nb',
    ]);
  });
});

describe('deleteBackward', () => {
  it('removes the character before the caret, whole emoji included', () => {
    expect(show(deleteBackward(stateOf('ab‸c')))).toBe('a‸c');
    expect(outline(deleteBackward(stateOf('a\u{1F600}‸')))).toEqual([
      'paragraph:a',
    ]);
  });

  it('removes a word or back to the line start', () => {
    expect(show(deleteBackward(stateOf('one two‸'), 'word'))).toBe('one ‸');
    expect(show(deleteBackward(stateOf('one two‸'), 'line'))).toBe('‸');
  });

  it('removes the selection', () => {
    expect(show(deleteBackward(stateOf('a⟦bc⟧d')))).toBe('a‸d');
  });

  it('joins with the block before at a block start', () => {
    expect(show(deleteBackward(stateOf('one\n\n‸two')))).toBe('one‸two');
  });

  it('turns a heading, quote, list item or code into a paragraph first', () => {
    expect(outline(deleteBackward(stateOf('# ‸Title')))).toEqual([
      'paragraph:Title',
    ]);
    expect(outline(deleteBackward(stateOf('> ‸q')))).toEqual(['paragraph:q']);
    expect(outline(deleteBackward(stateOf('- ‸item')))).toEqual([
      'paragraph:item',
    ]);
  });

  it('outdents a nested list item before leaving the list', () => {
    expect(outline(deleteBackward(stateOf('- a\n    - ‸b')))).toEqual([
      'bullet:a',
      'bullet:b',
    ]);
  });

  it('removes a divider before the caret', () => {
    const state = stateOf('a\n\n---\n\n‸b');

    expect(outline(deleteBackward(state))).toEqual([
      'paragraph:a',
      'paragraph:b',
    ]);
  });

  it('does nothing at the very start', () => {
    const state = stateOf('‸a');

    expect(deleteBackward(state)).toBe(state);
  });

  it('joins code into the block before as plain text', () => {
    const state = stateOf('```\ncode\n```\n\n‸tail');

    expect(outline(deleteBackward(state))).toEqual(['code:codetail']);
  });
});

describe('deleteForward', () => {
  it('removes the character after the caret', () => {
    expect(show(deleteForward(stateOf('a‸bc')))).toBe('a‸c');
  });

  it('removes a word', () => {
    expect(show(deleteForward(stateOf('‸one two'), 'word'))).toBe('‸ two');
  });

  it('pulls the next block in at the end of a block', () => {
    expect(show(deleteForward(stateOf('one‸\n\ntwo')))).toBe('one‸two');
  });

  it('removes a divider after the caret', () => {
    expect(outline(deleteForward(stateOf('a‸\n\n---\n\nb')))).toEqual([
      'paragraph:a',
      'paragraph:b',
    ]);
  });

  it('does nothing at the very end', () => {
    const state = stateOf('a‸');

    expect(deleteForward(state)).toBe(state);
  });
});

describe('deleteSelection', () => {
  it('keeps the first block type when blocks are joined', () => {
    expect(outline(deleteSelection(stateOf('# Ti⟦tle\n\nbody⟧ end')))).toEqual([
      'h1:Ti end',
    ]);
  });

  it('does nothing for a caret', () => {
    const state = stateOf('a‸');

    expect(deleteSelection(state)).toBe(state);
  });
});

describe('marks', () => {
  it('adds a mark to the selection and takes it off again', () => {
    const on = toggleMark(stateOf('a ⟦b c⟧ d'), 'bold');

    expect(show(on)).toBe('a ⟦**b c⟧** d');
    expect(isMarkActive(on, 'bold')).toBe(true);
    expect(show(toggleMark(on, 'bold'))).toBe('a ⟦b c⟧ d');
  });

  it('adds the mark when only part of the selection has it', () => {
    const partial = toggleMark(stateOf('⟦**a** b⟧'), 'bold');

    expect(show(partial)).toBe('**⟦a b⟧**');
  });

  it('works across blocks', () => {
    expect(show(toggleMark(stateOf('⟦one\n\ntwo⟧'), 'italic'))).toBe(
      '*⟦one*\n\n*two⟧*',
    );
  });

  it('combines marks', () => {
    const both = toggleMark(toggleMark(stateOf('⟦ab⟧'), 'bold'), 'italic');

    expect(activeMarks(both)).toEqual(['bold', 'italic']);
  });

  it('sets what typing carries when the selection is a bare caret, then forgets it on a move', () => {
    const state = toggleMark(stateOf('a‸'), 'underline');

    expect(activeMarks(state)).toEqual(['underline']);
    expect(show(state)).toBe('a‸');
    expect(activeMarks(toggleMark(state, 'underline'))).toEqual([]);
  });

  it('ignores marks in code blocks and on dividers', () => {
    const code = setBlockKind(stateOf('⟦ab⟧'), 'code');

    expect(
      present(present(toggleMark(code, 'bold').blocks[0]).runs[0]).marks,
    ).toEqual([]);
    expect(activeMarks(code)).toEqual([]);
  });

  it('clears formatting and links', () => {
    const state = stateOf('⟦**a** *b* [c](https://x.example)⟧');

    expect(show(clearFormatting(state))).toBe('⟦a b c⟧');
  });
});

describe('links', () => {
  it('links the selected text', () => {
    const next = setLink(stateOf('go ⟦here⟧ now'), 'https://x.example');

    expect(show(next)).toBe('go ⟦[here](https://x.example)⟧ now');
    expect(linkAtSelection(next)).toEqual({
      href: 'https://x.example',
      text: 'here',
    });
  });

  it('inserts the address as link text at a bare caret', () => {
    expect(show(setLink(stateOf('a ‸'), 'https://x.example'))).toBe(
      'a [https://x.example](https://x.example)‸',
    );
    expect(show(setLink(stateOf('a ‸'), 'https://x.example', 'site'))).toBe(
      'a [site](https://x.example)‸',
    );
  });

  it('retargets the link the caret is in', () => {
    const state = stateOf('[li‸nk](https://old.example)');

    expect(show(setLink(state, 'https://new.example'))).toBe(
      '[li‸nk](https://new.example)',
    );
  });

  it('refuses unsafe addresses', () => {
    const state = stateOf('⟦text⟧');

    expect(setLink(state, 'javascript:alert(1)')).toBe(state);
    expect(setLink(state, 'data:text/html,x')).toBe(state);
  });

  it('removes a link from the selection or from the whole link at the caret', () => {
    expect(show(removeLink(stateOf('[li‸nk](https://x.example) b')))).toBe(
      'li‸nk b',
    );
    expect(show(removeLink(stateOf('[⟦link⟧](https://x.example)')))).toBe(
      '⟦link⟧',
    );
  });

  it('reports the link only when the selection is inside one', () => {
    expect(linkAtSelection(stateOf('[li‸nk](https://x.example)'))?.href).toBe(
      'https://x.example',
    );
    expect(linkAtSelection(stateOf('plain ‸text'))).toBeNull();
    expect(linkAtSelection(stateOf('[a](https://x.example)⟦ b⟧'))).toBeNull();
  });

  it('reads the selected text within one block', () => {
    expect(selectedText(stateOf('a ⟦b c⟧'))).toBe('b c');
    expect(selectedText(stateOf('⟦a\n\nb⟧'))).toBe('');
  });
});

describe('block kinds', () => {
  it('sets the kind of the block, or of every block in the selection', () => {
    expect(outline(setBlockKind(stateOf('a‸'), 'h2'))).toEqual(['h2:a']);
    expect(outline(setBlockKind(stateOf('⟦a\n\nb⟧'), 'quote'))).toEqual([
      'quote:a',
      'quote:b',
    ]);
  });

  it('skips the block a selection only touches at its start', () => {
    expect(outline(setBlockKind(stateOf('⟦a\n\n⟧b'), 'h1'))).toEqual([
      'h1:a',
      'paragraph:b',
    ]);
  });

  it('toggles back to a paragraph', () => {
    const quote = toggleBlockKind(stateOf('a‸'), 'quote');

    expect(isBlockKindActive(quote, 'quote')).toBe(true);
    expect(currentBlockKey(quote)).toBe('quote');
    expect(outline(toggleBlockKind(quote, 'quote'))).toEqual(['paragraph:a']);
  });

  it('turns a list into another list keeping depth and text', () => {
    const ordered = setBlockKind(stateOf('- a\n    - b‸'), 'ordered');

    expect(outline(ordered)).toEqual(['bullet:a', 'ordered@1:b']);
  });

  it('makes several blocks into one code block, mapping the selection', () => {
    const next = setBlockKind(stateOf('⟦a\n\nb⟧'), 'code');

    expect(outline(next)).toEqual(['code:a\nb']);
    expect(next.selection.focus).toEqual({ index: 0, offset: 3 });
  });

  it('strips marks and links when text becomes code', () => {
    const next = setBlockKind(stateOf('**a** [b](https://x.example)‸'), 'code');

    expect(present(next.blocks[0]).runs).toEqual([{ text: 'a b', marks: [] }]);
  });

  it('sets a task and flips its checkbox', () => {
    const task = setBlockKind(stateOf('a‸'), 'task');

    expect(outline(task)).toEqual(['task:a']);
    expect(outline(setChecked(task, 0))).toEqual(['task+:a']);
    expect(outline(setChecked(setChecked(task, 0), 0, false))).toEqual([
      'task:a',
    ]);
    const paragraphState = stateOf('a‸');

    expect(setChecked(paragraphState, 0)).toBe(paragraphState);
  });
});

describe('dividers', () => {
  it('replaces an empty paragraph and keeps a paragraph after it', () => {
    expect(outline(insertDivider(stateOf('a\n\n‸')))).toEqual([
      'paragraph:a',
      'divider:',
      'paragraph:',
    ]);
  });

  it('goes after the block when the caret is at its end', () => {
    expect(outline(insertDivider(stateOf('a‸')))).toEqual([
      'paragraph:a',
      'divider:',
      'paragraph:',
    ]);
  });

  it('splits the block when the caret is in the middle', () => {
    expect(outline(insertDivider(stateOf('ab‸cd')))).toEqual([
      'paragraph:ab',
      'divider:',
      'paragraph:cd',
    ]);
  });

  it('is what the divider kind does', () => {
    expect(outline(setBlockKind(stateOf('a‸'), 'divider'))).toContain(
      'divider:',
    );
  });
});

describe('lists', () => {
  const list = '- a\n- b‸\n- c';

  it('nests an item under the one above, with its sub-items', () => {
    const state = stateOf('- a\n- ⟦b⟧\n    - c');
    const next = indentList(state);

    expect(outline(next)).toEqual(['bullet:a', 'bullet@1:b', 'bullet@2:c']);
  });

  it('will not nest the first item or nest deeper than one below the item above', () => {
    const first = stateOf('- ‸a\n- b');

    expect(indentList(first)).toBe(first);
    const nested = indentList(stateOf('- a\n- b‸'));

    expect(indentList(nested)).toBe(nested);
  });

  it('moves items up a level', () => {
    expect(outline(outdentList(stateOf('- a\n    - b‸')))).toEqual([
      'bullet:a',
      'bullet:b',
    ]);
    const top = stateOf(list);

    expect(outdentList(top).blocks.map((b) => b.depth)).toEqual([0, 0, 0]);
  });

  it('knows when Tab can indent', () => {
    expect(canIndent(stateOf(list))).toBe(true);
    expect(canIndent(stateOf('plain‸'))).toBe(false);
  });

  it('indents several selected items together', () => {
    const next = indentList(stateOf('- a\n- ⟦b\n- c⟧'));

    expect(next.blocks.map((b) => b.depth)).toEqual([0, 1, 1]);
  });
});

describe('insertFragment', () => {
  const blocks = (text: string) => plainTextToBlocks(text);

  it('pastes inline text into the block', () => {
    expect(show(insertFragment(stateOf('a‸b'), blocks('XY')))).toBe('aXY‸b');
  });

  it('keeps the marks and links of what is pasted', () => {
    const fragment = stateOf('**bold** [l](https://x.example)').blocks;

    expect(show(insertFragment(stateOf('‸'), fragment))).toBe(
      '**bold** [l](https://x.example)‸',
    );
  });

  it('splits the block around several pasted blocks', () => {
    expect(
      outline(insertFragment(stateOf('ab‸cd'), blocks('X\nY\nZ'))),
    ).toEqual(['paragraph:abX', 'paragraph:Y', 'paragraph:Zcd']);
  });

  it('puts the caret after the pasted text', () => {
    const next = insertFragment(stateOf('ab‸cd'), blocks('X\nY\nZ'));

    expect(next.selection.focus).toEqual({ index: 2, offset: 1 });
  });

  it('replaces an empty block with what is pasted, keeping its types', () => {
    const fragment = [
      makeBlock('heading', [], { level: 2 }),
      paragraph('body'),
    ];

    expect(outline(insertFragment(stateOf('‸'), fragment))).toEqual([
      'h2:',
      'paragraph:body',
    ]);
  });

  it('replaces the selection', () => {
    expect(show(insertFragment(stateOf('a⟦bc⟧d'), blocks('X')))).toBe('aX‸d');
  });

  it('pastes only text into a code block', () => {
    const code = setBlockKind(stateOf('a‸'), 'code');
    const fragment = [
      makeBlock('heading', [{ text: 'H', marks: ['bold'] }], { level: 1 }),
      paragraph('p'),
    ];

    expect(outline(insertFragment(code, fragment))).toEqual(['code:aH\np']);
  });

  it('keeps a pasted divider as a block and the text after it', () => {
    const next = insertFragment(stateOf('ab‸cd'), [
      paragraph('X'),
      makeBlock('divider'),
    ]);

    expect(outline(next)).toEqual([
      'paragraph:abX',
      'divider:',
      'paragraph:cd',
    ]);
  });

  it('ignores an empty fragment', () => {
    const state = stateOf('a‸');

    expect(insertFragment(state, [])).toBe(state);
  });
});

describe('selectAll', () => {
  it('selects from the first position to the last', () => {
    const next = selectAll(stateOf('one\n\ntwo‸'));

    expect(next.selection.anchor).toEqual({ index: 0, offset: 0 });
    expect(next.selection.focus).toEqual({ index: 1, offset: 3 });
  });
});
