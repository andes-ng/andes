import {
  deleteBackward,
  deleteSelection,
  insertFragment,
  insertText,
  splitBlock,
} from './rich-text-commands';
import {
  addColumn,
  addRow,
  completeVariable,
  convertTypedToken,
  deleteColumn,
  deleteRow,
  insertImage,
  insertTable,
  insertVariable,
  logicDepths,
  makeTable,
  moveCell,
  removeTable,
  setAlign,
  setColor,
  setRowEach,
  tableAt,
  tableFromTsv,
  toggleHeaderRow,
  unwrapLogic,
  updateVariable,
  variableQuery,
  wrapInLogic,
} from './rich-text-document';
import {
  AndesRichTextBlock,
  AndesRichTextState,
  ANDES_RICH_TEXT_ATOM,
  applyPolicy,
  ANDES_RICH_TEXT_FULL_POLICY,
  blockText,
  caret,
  createState,
  makeAtomRun,
  makeBlock,
  makeRun,
  normalizeTables,
  paragraph,
  runsTemplateText,
} from './rich-text-model';
import { present } from './present';

function at(
  blocks: AndesRichTextBlock[],
  index: number,
  offset: number,
): AndesRichTextState {
  return createState(blocks, caret(index, offset));
}

const texts = (state: AndesRichTextState) =>
  state.blocks.map((block) => `${block.type}:${runsTemplateText(block.runs)}`);

describe('variables in the text', () => {
  it('inserts a chip as one character that typing goes around', () => {
    let state = at([paragraph('Hi ')], 0, 3);
    state = insertVariable(state, { kind: 'variable', path: 'user.name' });
    state = insertText(state, '!');

    expect(blockText(present(state.blocks[0]))).toBe(
      `Hi ${ANDES_RICH_TEXT_ATOM}!`,
    );
    expect(runsTemplateText(present(state.blocks[0]).runs)).toBe(
      'Hi {{ user.name }}!',
    );
    expect(state.selection.focus.offset).toBe(5);
  });

  it('deletes a chip whole with Backspace', () => {
    let state = at([paragraph('Hi ')], 0, 3);
    state = insertVariable(state, { kind: 'variable', path: 'user.name' });
    state = deleteBackward(state);

    expect(runsTemplateText(present(state.blocks[0]).runs)).toBe('Hi ');
  });

  it('never merges two chips or a chip with text', () => {
    const block = makeBlock('paragraph', [
      makeAtomRun({ kind: 'variable', path: 'a' }),
      makeAtomRun({ kind: 'variable', path: 'b' }),
      makeRun('x'),
    ]);

    expect(block.runs).toHaveLength(3);
  });

  it('writes formats and fallbacks into the token', () => {
    const state = insertVariable(at([paragraph('')], 0, 0), {
      kind: 'variable',
      path: 'order.total',
      filters: "currency:'USD'",
      fallback: "it's free",
    });

    expect(runsTemplateText(present(state.blocks[0]).runs)).toBe(
      "{{ order.total | currency:'USD' ?? 'it\\'s free' }}",
    );
  });

  it('changes and removes a chip', () => {
    let state = insertVariable(at([paragraph('')], 0, 0), {
      kind: 'variable',
      path: 'a',
    });
    const id = present(state.blocks[0]).id;
    state = updateVariable(state, id, 0, {
      kind: 'variable',
      path: 'a',
      filters: 'upper',
    });
    expect(runsTemplateText(present(state.blocks[0]).runs)).toBe(
      '{{ a | upper }}',
    );

    state = updateVariable(state, id, 0, null);
    expect(runsTemplateText(present(state.blocks[0]).runs)).toBe('');
  });

  it('finds the query typed after two braces and completes it', () => {
    const state = at([paragraph('Dear {{cust')], 0, 11);
    const query = variableQuery(state);

    expect(query).toEqual({ index: 0, from: 5, query: 'cust' });
    const done = completeVariable(state, present(query), {
      kind: 'variable',
      path: 'customer.name',
    });
    expect(runsTemplateText(present(done.blocks[0]).runs)).toBe(
      'Dear {{ customer.name }}',
    );
  });

  it('has no query outside a pair of braces or after a closed token', () => {
    expect(variableQuery(at([paragraph('plain text')], 0, 10))).toBeNull();
    expect(variableQuery(at([paragraph('{{ a }} b')], 0, 9))).toBeNull();
  });

  it('only opens a single-character trigger at a word start', () => {
    expect(variableQuery(at([paragraph('mail@exa')], 0, 8), '@')).toBeNull();
    expect(variableQuery(at([paragraph('Hi @na')], 0, 6), '@')?.query).toBe(
      'na',
    );
  });

  it('turns a typed token into a chip and a typed logic line into a marker', () => {
    const chip = convertTypedToken(
      at([paragraph('Hi {{ user.name }}')], 0, 18),
    );
    expect(chip && runsTemplateText(present(chip.blocks[0]).runs)).toBe(
      'Hi {{ user.name }}',
    );
    expect(present(chip?.blocks[0]).runs.some((run) => run.atom)).toBe(true);

    const marker = convertTypedToken(
      at([paragraph('{{#if user.vip}}')], 0, 16),
    );
    expect(present(marker?.blocks[0]).template).toEqual({
      kind: 'if',
      expr: 'user.vip',
    });
    expect(present(marker?.blocks[1]).type).toBe('paragraph');

    expect(convertTypedToken(at([paragraph('{{ 1 + }}')], 0, 9))).toBeNull();
  });

  it('turns chips back into tokens when variables are not allowed', () => {
    const blocks = insertVariable(at([paragraph('')], 0, 0), {
      kind: 'variable',
      path: 'a',
    }).blocks;
    const cleaned = applyPolicy(blocks, {
      ...ANDES_RICH_TEXT_FULL_POLICY,
      variables: false,
    });

    expect(present(cleaned[0]).runs).toEqual([{ text: '{{ a }}', marks: [] }]);
  });

  it('never makes a chip from a typed object character', () => {
    const state = insertText(
      at([paragraph('')], 0, 0),
      `a${ANDES_RICH_TEXT_ATOM}b`,
    );
    expect(blockText(present(state.blocks[0]))).toBe('ab');
  });
});

describe('logic blocks', () => {
  it('wraps the selected blocks in a condition and nests the depths', () => {
    const state = createState(
      [paragraph('a'), paragraph('b'), paragraph('c')],
      {
        anchor: { index: 0, offset: 0 },
        focus: { index: 1, offset: 1 },
      },
    );
    const wrapped = wrapInLogic(state, 'if', 'user.vip');

    expect(wrapped.blocks.map((b) => b.template?.kind ?? blockText(b))).toEqual(
      ['if', 'a', 'b', 'end', 'c'],
    );
    const depths = logicDepths(wrapped.blocks);
    expect(wrapped.blocks.map((b) => depths.get(b.id))).toEqual([
      0, 1, 1, 0, 0,
    ]);
  });

  it('never cuts a table when wrapping', () => {
    const table = makeTable(2, 2);
    const state = at([paragraph('x'), ...table], 2, 0);
    const wrapped = wrapInLogic(state, 'each', 'items as item');
    expect(present(wrapped.blocks[1]).template?.kind).toBe('each');
    expect(present(wrapped.blocks[6]).template?.kind).toBe('end');
  });

  it('removes a block and keeps its content', () => {
    const wrapped = wrapInLogic(at([paragraph('a')], 0, 0), 'if', 'x');
    const opener = wrapped.blocks.find((b) => b.template?.kind === 'if');
    const unwrapped = unwrapLogic(wrapped, present(opener).id);

    expect(unwrapped.blocks.some((b) => b.template)).toBe(false);
    expect(blockText(present(unwrapped.blocks[0]))).toBe('a');
  });
});

describe('tables', () => {
  it('inserts a table with a header row and a paragraph after it', () => {
    const state = insertTable(at([paragraph('')], 0, 0), 2, 3);

    expect(state.blocks.filter((b) => b.cell)).toHaveLength(6);
    expect(present(state.blocks[0]).cell?.header).toBe(true);
    expect(present(state.blocks[state.blocks.length - 1]).type).toBe(
      'paragraph',
    );
    expect(state.selection.focus.index).toBe(0);
  });

  it('keeps Enter, Backspace and selections inside the cells', () => {
    const table = makeTable(2, 2, false, [
      ['a', 'b'],
      ['c', 'd'],
    ]);
    let state = at(table, 1, 0);
    expect(deleteBackward(state)).toBe(state);

    state = splitBlock(at(table, 0, 1));
    expect(state.blocks).toHaveLength(4);
    expect(blockText(present(state.blocks[0]))).toBe('a\n');

    state = deleteSelection(
      createState(table, {
        anchor: { index: 0, offset: 0 },
        focus: { index: 3, offset: 1 },
      }),
    );
    expect(state.blocks).toHaveLength(4);
    expect(state.blocks.every((b) => blockText(b) === '')).toBe(true);
  });

  it('adds and removes rows and columns', () => {
    let state = at(makeTable(2, 2), 0, 0);
    state = addRow(state, 'below');
    expect(tableAt(state)?.rows).toBe(3);
    state = addColumn(state, 'after');
    expect(tableAt(state)?.cols).toBe(3);
    state = deleteRow(state);
    expect(tableAt(state)?.rows).toBe(2);
    state = deleteColumn(state);
    expect(tableAt(state)?.cols).toBe(2);
    state = removeTable(state);
    expect(state.blocks.some((b) => b.cell)).toBe(false);
  });

  it('toggles the header row and repeats a row for a list', () => {
    let state = at(makeTable(2, 2, false), 2, 0);
    state = toggleHeaderRow(state);
    expect(state.blocks.slice(0, 2).every((b) => b.cell?.header)).toBe(true);
    state = setRowEach(state, 'items as item');
    expect(
      state.blocks.slice(2, 4).every((b) => b.cell?.each === 'items as item'),
    ).toBe(true);
    state = setRowEach(state, null);
    expect(state.blocks.some((b) => b.cell?.each)).toBe(false);
  });

  it('moves with Tab and adds a row after the last cell', () => {
    const state = at(makeTable(1, 2, false, [['a', 'b']]), 0, 0);
    const next = moveCell(state, 1);
    expect(next?.selection.focus.index).toBe(1);
    const added = moveCell({ ...state, selection: caret(1, 0) }, 1);
    expect(tableAt(present(added))?.rows).toBe(2);
    expect(moveCell(at([paragraph('x')], 0, 0), 1)).toBeNull();
  });

  it('reads tab-separated text as a table', () => {
    const table = tableFromTsv('a\tb\nc\td');
    expect(table?.map(blockText)).toEqual(['a', 'b', 'c', 'd']);
    expect(tableFromTsv('just text')).toBeNull();
  });

  it('pastes several blocks into a cell as lines', () => {
    const state = insertFragment(at(makeTable(1, 1), 0, 0), [
      paragraph('x'),
      paragraph('y'),
    ]);
    expect(blockText(present(state.blocks[0]))).toBe('x\ny');
  });

  it('repairs a broken grid', () => {
    const [a, b, c] = makeTable(2, 2);
    const fixed = normalizeTables([present(a), present(b), present(c)]);
    expect(fixed).toHaveLength(4);
  });
});

describe('images, alignment and colour', () => {
  it('inserts an image in place of an empty paragraph, with a paragraph after it', () => {
    const state = insertImage(at([paragraph('')], 0, 0), {
      src: 'https://x.example/a.png',
      alt: 'A',
    });
    expect(texts(state)).toEqual(['image:', 'paragraph:']);
    expect(state.selection.focus.index).toBe(1);
  });

  it('splits a paragraph to insert an image in the middle', () => {
    const state = insertImage(at([paragraph('abcd')], 0, 2), {
      src: '/a.png',
      alt: '',
    });
    expect(texts(state)).toEqual(['paragraph:ab', 'image:', 'paragraph:cd']);
  });

  it('aligns paragraphs and colours a selection', () => {
    let state = createState([paragraph('hello')], {
      anchor: { index: 0, offset: 0 },
      focus: { index: 0, offset: 5 },
    });
    state = setAlign(state, 'center');
    expect(present(state.blocks[0]).align).toBe('center');
    state = setColor(state, 'color', '#1d4ed8');
    expect(present(present(state.blocks[0]).runs[0]).color).toBe('#1d4ed8');
    state = setColor(state, 'color', null);
    expect(present(present(state.blocks[0]).runs[0]).color).toBeUndefined();
    state = setAlign(state, 'left');
    expect(present(state.blocks[0]).align).toBeUndefined();
  });
});
