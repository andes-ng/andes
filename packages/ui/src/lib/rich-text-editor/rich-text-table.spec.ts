import {
  addColumn,
  addRow,
  deleteColumn,
  deleteRow,
  makeTable,
  moveCell,
  setAlign,
  setColor,
  setRowEach,
  tableAt,
  toggleHeaderRow,
} from './rich-text-document';
import {
  clearFormatting,
  deleteSelection,
  toggleMark,
} from './rich-text-commands';
import {
  AndesRichTextBlock,
  AndesRichTextState,
  blockText,
  createState,
  normalizeTables,
} from './rich-text-model';
import { present } from './present';
import {
  canMergeCells,
  canSplitCell,
  copyCells,
  extendCellSelection,
  mergeCells,
  selectedCells,
  splitCell,
} from './rich-text-table';

const letters = (rows: number, cols: number, header = false) =>
  makeTable(
    rows,
    cols,
    header,
    Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => `${r}${c}`),
    ),
  );

/** A selection from the start of one cell to the end of another, by block index. */
const select = (
  blocks: AndesRichTextBlock[],
  from: number,
  to = from,
): AndesRichTextState =>
  createState(blocks, {
    anchor: { index: from, offset: 0 },
    focus: { index: to, offset: to === from ? 0 : 1 },
  });

/** `row,col rowspan x colspan text` for each cell, in document order. */
const layout = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map(
    (b) =>
      `${b.cell?.row},${b.cell?.col} ${b.cell?.rowspan ?? 1}x${b.cell?.colspan ?? 1} ${blockText(b)}`,
  );

describe('merging and splitting table cells', () => {
  it('selects the rectangle between the anchor cell and the focus cell', () => {
    const table = letters(3, 3);
    expect(selectedCells(select(table, 0, 4))).toEqual({
      ids: [0, 1, 3, 4].map((i) => table[i]?.id),
      rect: { top: 0, left: 0, bottom: 1, right: 1 },
    });
    expect(selectedCells(select(table, 2))).toBeNull();
  });

  it('merges the selected cells into the first one and keeps all their text', () => {
    const state = mergeCells(select(letters(3, 3), 0, 4));
    expect(layout(state.blocks)).toEqual([
      '0,0 2x2 00\n01\n10\n11',
      '0,2 1x1 02',
      '1,2 1x1 12',
      '2,0 1x1 20',
      '2,1 1x1 21',
      '2,2 1x1 22',
    ]);
    expect(state.selection.focus.index).toBe(0);
  });

  it('keeps a row that holds only covered places', () => {
    const state = mergeCells(select(letters(2, 2), 0, 3));
    expect(layout(state.blocks)).toEqual(['0,0 2x2 00\n01\n10\n11']);
    expect(tableAt(state)).toMatchObject({ rows: 2, cols: 2 });
  });

  it('grows the selection over a merged cell it only touches', () => {
    const merged = mergeCells(select(letters(3, 3), 1, 4)).blocks;
    const inRowOne = merged.findIndex((b) => blockText(b) === '10');
    const below = merged.findIndex((b) => blockText(b) === '20');
    // From "10" to "20" stays one column; from "00" to "10" does too, beside the merged one.
    expect(selectedCells(select([...merged], inRowOne, below))?.rect).toEqual({
      top: 1,
      left: 0,
      bottom: 2,
      right: 0,
    });
    const last = merged.findIndex((b) => blockText(b) === '22');
    expect(selectedCells(select([...merged], inRowOne, last))?.rect).toEqual({
      top: 0,
      left: 0,
      bottom: 2,
      right: 2,
    });
  });

  it('has nothing to merge with a caret, or across a repeated row', () => {
    expect(canMergeCells(select(letters(2, 2), 0))).toBe(false);
    const repeated = letters(2, 2).map((b) =>
      b.cell?.row === 1
        ? { ...b, cell: { ...b.cell, each: 'items as item' } }
        : b,
    );
    expect(canMergeCells(select(repeated, 0, 2))).toBe(false);
    expect(canMergeCells(select(repeated, 2, 3))).toBe(true);
    expect(mergeCells(select(repeated, 0, 2)).blocks).toBe(repeated);
  });

  it('splits a merged cell back into single cells, the text staying in the first', () => {
    const merged = mergeCells(select(letters(3, 3), 0, 4));
    expect(canSplitCell(merged)).toBe(true);
    const state = splitCell(merged);
    expect(layout(state.blocks)).toEqual([
      '0,0 1x1 00\n01\n10\n11',
      '0,1 1x1 ',
      '0,2 1x1 02',
      '1,0 1x1 ',
      '1,1 1x1 ',
      '1,2 1x1 12',
      '2,0 1x1 20',
      '2,1 1x1 21',
      '2,2 1x1 22',
    ]);
    expect(canSplitCell(state)).toBe(false);
  });

  it('keeps the column widths through merging and splitting', () => {
    const table = letters(1, 3).map((b, i) => ({
      ...b,
      cell: { ...present(present(b).cell), width: [20, 30, 50][i] },
    }));
    const merged = mergeCells(select(table, 0, 1));
    expect(merged.blocks[0]?.cell?.widths).toEqual([20, 30]);
    const split = splitCell(merged);
    expect(split.blocks.map((b) => b.cell?.width)).toEqual([20, 30, 50]);
  });

  it('lays out stored spans, filling the holes and clipping at a repeated row', () => {
    const [a, b, c, d] = letters(2, 2);
    const stored = [
      { ...present(a), cell: { ...present(present(a).cell), rowspan: 2 } },
      present(b),
      { ...present(d), cell: { ...present(present(d).cell), col: 0 } },
    ];
    expect(layout(normalizeTables(stored))).toEqual([
      '0,0 2x1 00',
      '0,1 1x1 01',
      '1,1 1x1 11',
    ]);
    const repeated = [
      { ...present(a), cell: { ...present(present(a).cell), rowspan: 2 } },
      present(b),
      {
        ...present(c),
        cell: { ...present(present(c).cell), each: 'items as item' },
      },
    ];
    expect(normalizeTables(repeated)[0]?.cell?.rowspan).toBeUndefined();
  });
});

describe('rows and columns around a merged cell', () => {
  /** 3×3 with the top left 2×2 merged; the caret in the cell holding `text`. */
  const merged = (text: string): AndesRichTextState => {
    const state = mergeCells(select(letters(3, 3), 0, 4));
    const index = state.blocks.findIndex((b) => blockText(b) === text);
    return select([...state.blocks], index);
  };
  const short = (blocks: readonly AndesRichTextBlock[]) =>
    layout(blocks).map((line) => line.replace(/\n.*/s, '+'));

  it('stretches it over a row or a column added inside it', () => {
    expect(short(addRow(merged('02'), 'below').blocks)).toEqual([
      '0,0 3x2 00+',
      '0,2 1x1 02',
      '1,2 1x1 ',
      '2,2 1x1 12',
      '3,0 1x1 20',
      '3,1 1x1 21',
      '3,2 1x1 22',
    ]);
    const columns = addColumn(merged('21'), 'before').blocks;
    expect(short(columns)[0]).toBe('0,0 2x3 00+');
    expect(tableAt(select([...columns], 0))).toMatchObject({
      rows: 3,
      cols: 4,
    });
  });

  it('adds beside it, never inside it, from the merged cell itself', () => {
    const below = addRow(merged('00\n01\n10\n11'), 'below');
    expect(short(below.blocks).slice(0, 5)).toEqual([
      '0,0 2x2 00+',
      '0,2 1x1 02',
      '1,2 1x1 12',
      '2,0 1x1 ',
      '2,1 1x1 ',
    ]);
    const after = addColumn(merged('00\n01\n10\n11'), 'after');
    expect(short(after.blocks).slice(0, 3)).toEqual([
      '0,0 2x2 00+',
      '0,2 1x1 ',
      '0,3 1x1 02',
    ]);
  });

  it('keeps its text when the row or column it starts in is deleted', () => {
    const noRow = deleteRow(merged('00\n01\n10\n11'));
    expect(short(noRow.blocks)).toEqual([
      '0,0 1x2 00+',
      '0,2 1x1 12',
      '1,0 1x1 20',
      '1,1 1x1 21',
      '1,2 1x1 22',
    ]);
    const noColumn = deleteColumn(merged('00\n01\n10\n11'));
    expect(short(noColumn.blocks)).toEqual([
      '0,0 2x1 00+',
      '0,1 1x1 02',
      '1,1 1x1 12',
      '2,0 1x1 21',
      '2,1 1x1 22',
    ]);
  });

  it('shrinks it when a row or column through it is deleted', () => {
    expect(short(deleteRow(merged('12')).blocks)).toEqual([
      '0,0 1x2 00+',
      '0,2 1x1 02',
      '1,0 1x1 20',
      '1,1 1x1 21',
      '1,2 1x1 22',
    ]);
    expect(short(deleteColumn(merged('21')).blocks)[0]).toBe('0,0 2x1 00+');
  });

  it('walks the cells with Tab and adds a row at the bottom after the last', () => {
    const state = mergeCells(select(letters(2, 2), 1, 3));
    const next = moveCell(select([...state.blocks], 2), 1);
    expect(next && tableAt(next)).toMatchObject({ rows: 3, cols: 2 });
    expect(next?.blocks[next.selection.focus.index]?.cell).toMatchObject({
      row: 2,
    });
  });

  it('makes the whole first row a header and splits a cell that a repeated row would cross', () => {
    const headed = toggleHeaderRow(merged('02'));
    expect(
      headed.blocks.filter((b) => b.cell?.header).map((b) => b.cell?.col),
    ).toEqual([0, 2]);
    const repeated = setRowEach(merged('00\n01\n10\n11'), 'items as item');
    expect(repeated.blocks[0]?.cell).toMatchObject({
      each: 'items as item',
    });
    expect(repeated.blocks[0]?.cell?.rowspan).toBeUndefined();
    expect(repeated.blocks).toHaveLength(9);
  });
});

describe('a cell selection in the keyboard and the editing commands', () => {
  it('grows and shrinks by whole cells', () => {
    const table = letters(3, 3);
    let state = extendCellSelection(select(table, 0), 'right');
    state = extendCellSelection(state, 'down');
    expect(selectedCells(state)?.rect).toEqual({
      top: 0,
      left: 0,
      bottom: 1,
      right: 1,
    });
    state = extendCellSelection(state, 'up');
    expect(selectedCells(state)?.rect.bottom).toBe(0);
    state = extendCellSelection(state, 'left');
    expect(selectedCells(state)).toBeNull();
    expect(extendCellSelection(state, 'up')).toBe(state);
  });

  it('empties only the selected cells on delete', () => {
    const state = deleteSelection(select(letters(2, 3), 0, 4));
    expect(state.blocks.map(blockText)).toEqual(['', '', '02', '', '', '12']);
  });
});

describe('formatting a cell selection', () => {
  /** The first column of a 2×2 table selected, from the bottom cell up. */
  const column = (): AndesRichTextState =>
    createState(letters(2, 2), {
      anchor: { index: 2, offset: 2 },
      focus: { index: 0, offset: 0 },
    });

  it('marks, colours, aligns and clears only the selected cells', () => {
    const bold = toggleMark(column(), 'bold');
    expect(bold.blocks.map((b) => b.runs[0]?.marks.length)).toEqual([
      1, 0, 1, 0,
    ]);
    expect(
      setColor(column(), 'color', '#112233').blocks.map(
        (b) => b.runs[0]?.color ?? '',
      ),
    ).toEqual(['#112233', '', '#112233', '']);
    expect(
      setAlign(column(), 'center').blocks.map((b) => b.align ?? ''),
    ).toEqual(['center', '', 'center', '']);
    expect(
      clearFormatting({ ...bold, selection: column().selection }).blocks.map(
        (b) => b.runs[0]?.marks.length,
      ),
    ).toEqual([0, 0, 0, 0]);
  });

  it('copies the selected rectangle as a table of its own', () => {
    const copy = copyCells(column());
    expect(layout(copy?.blocks ?? [])).toEqual(['0,0 1x1 00', '1,0 1x1 10']);
    expect(copy?.text).toBe('00\n10');
    expect(copyCells(createState(letters(2, 2)))).toBeNull();
  });
});
