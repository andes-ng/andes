/**
 * Merged cells and cell selections: pure functions over the state. A table is a run of
 * `table-cell` blocks, and a merged cell is one block with a `colspan` or a `rowspan`; the places
 * it covers hold no block. A cell selection is nothing of its own: it is a text selection whose
 * two ends are in different cells of one table, read as the rectangle between them, so it never
 * reaches the value and makes no undo step.
 */
import {
  AndesRichTextBlock,
  AndesRichTextCell,
  AndesRichTextRun,
  AndesRichTextState,
  blockLength,
  andesRichTextBlockId,
  caret,
  orderedSelection,
  runsText,
  tableGrid,
  makeBlock,
  makeRun,
  normalizeRuns,
  normalizeTables,
  tableSize,
  tableWidths,
} from './rich-text-model';
import { present } from './present';

/** The places a set of cells covers, both ends included. */
export interface AndesRichTextCellRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

/** The table around the caret: its cells' indexes, size and the caret's cell. */
export function tableAt(
  state: AndesRichTextState,
  index = state.selection.focus.index,
): {
  id: string;
  first: number;
  last: number;
  rows: number;
  cols: number;
  row: number;
  col: number;
  cells: readonly AndesRichTextBlock[];
} | null {
  const block = state.blocks[index];
  if (!block?.cell) return null;
  const id = block.cell.table;
  let first = index;
  while (first > 0 && present(state.blocks[first - 1]).cell?.table === id)
    first -= 1;
  let last = index;
  while (
    last < state.blocks.length - 1 &&
    present(state.blocks[last + 1]).cell?.table === id
  )
    last += 1;
  const cells = state.blocks.slice(first, last + 1);
  const { rows, cols } = tableSize(cells);
  return {
    id,
    first,
    last,
    cols,
    rows,
    row: block.cell.row,
    col: block.cell.col,
    cells,
  };
}

const extent = (cell: AndesRichTextCell): AndesRichTextCellRect => ({
  top: cell.row,
  left: cell.col,
  bottom: cell.row + (cell.rowspan ?? 1) - 1,
  right: cell.col + (cell.colspan ?? 1) - 1,
});

const overlaps = (a: AndesRichTextCellRect, b: AndesRichTextCellRect) =>
  a.top <= b.bottom &&
  b.top <= a.bottom &&
  a.left <= b.right &&
  b.left <= a.right;

const union = (
  a: AndesRichTextCellRect,
  b: AndesRichTextCellRect,
): AndesRichTextCellRect => ({
  top: Math.min(a.top, b.top),
  left: Math.min(a.left, b.left),
  bottom: Math.max(a.bottom, b.bottom),
  right: Math.max(a.right, b.right),
});

const inside = (a: AndesRichTextCellRect, b: AndesRichTextCellRect) =>
  a.top >= b.top &&
  a.left >= b.left &&
  a.bottom <= b.bottom &&
  a.right <= b.right;

/**
 * The cells selected as a block: the smallest rectangle holding the anchor's cell and the
 * focus's cell and cutting no merged cell. `null` unless the two are different cells of a table.
 */
export function selectedCells(
  state: AndesRichTextState,
): { ids: string[]; rect: AndesRichTextCellRect } | null {
  const { anchor, focus } = state.selection;
  if (anchor.index === focus.index) return null;
  const from = state.blocks[anchor.index]?.cell;
  const to = state.blocks[focus.index]?.cell;
  if (!from || !to || from.table !== to.table) return null;
  const info = tableAt(state);
  if (!info) return null;
  let rect = union(extent(from), extent(to));
  for (;;) {
    const grown = info.cells.reduce((all, block) => {
      const own = extent(present(block.cell));
      return overlaps(own, all) ? union(all, own) : all;
    }, rect);
    if (inside(grown, rect)) break;
    rect = grown;
  }
  const ids = info.cells
    .filter((block) => overlaps(extent(present(block.cell)), rect))
    .map((block) => block.id);
  return { ids, rect };
}

/** The stretch of text each selected block has in the selection: whole cells when they are. */
export function selectedSpans(
  state: AndesRichTextState,
): { index: number; from: number; to: number }[] {
  const length = (index: number) => blockLength(present(state.blocks[index]));
  const cells = selectedCells(state);
  if (cells) {
    return state.blocks.flatMap((block, index) =>
      cells.ids.includes(block.id)
        ? [{ index, from: 0, to: length(index) }]
        : [],
    );
  }
  const { start, end } = orderedSelection(state.selection);
  return Array.from({ length: end.index - start.index + 1 }, (_, i) => {
    const index = start.index + i;
    return {
      index,
      from: index === start.index ? start.offset : 0,
      to: index === end.index ? end.offset : length(index),
    };
  });
}

/** The selected cells as a table of their own, and as tab-separated text, for the clipboard. */
export function copyCells(
  state: AndesRichTextState,
): { blocks: AndesRichTextBlock[]; text: string } | null {
  const selected = selectedCells(state);
  if (!selected) return null;
  const { top, left } = selected.rect;
  const table = andesRichTextBlockId();
  const blocks = state.blocks
    .filter((block) => selected.ids.includes(block.id))
    .map((block) => {
      const source = present(block.cell);
      return {
        ...block,
        id: andesRichTextBlockId(),
        cell: {
          ...source,
          table,
          row: source.row - top,
          col: source.col - left,
        },
      };
    });
  const text = tableGrid(blocks)
    .map((row) =>
      Array.from(row, (block) =>
        block ? runsText(block.runs).replace(/\n/g, ' ') : '',
      ).join('\t'),
    )
    .join('\n');
  return { blocks, text };
}

/** The selected cells can become one: more than one, and no repeated row in a taller result. */
export function canMergeCells(state: AndesRichTextState): boolean {
  const selected = selectedCells(state);
  if (!selected || selected.ids.length < 2) return false;
  const { top, bottom } = selected.rect;
  return (
    top === bottom ||
    !tableAt(state)?.cells.some(
      (block) =>
        !!block.cell?.each && block.cell.row >= top && block.cell.row <= bottom,
    )
  );
}

/** Makes the selected cells one, keeping the text of each on its own line. */
export function mergeCells(state: AndesRichTextState): AndesRichTextState {
  const selected = selectedCells(state);
  const info = tableAt(state);
  if (!selected || !info || !canMergeCells(state)) return state;
  const { rect, ids } = selected;
  const chosen = info.cells.filter((block) => ids.includes(block.id));
  const first = present(chosen[0]);
  const runs: AndesRichTextRun[] = [];
  for (const block of chosen) {
    if (blockLength(block) === 0) continue;
    if (runs.length > 0) runs.push(makeRun('\n'));
    runs.push(...block.runs);
  }
  const widths = tableWidths(info.cells)
    .slice(rect.left, rect.right + 1)
    .map((width) => width ?? 0);
  const merged: AndesRichTextBlock = {
    ...first,
    runs: normalizeRuns(runs),
    cell: {
      ...present(first.cell),
      colspan: rect.right - rect.left + 1,
      rowspan: rect.bottom - rect.top + 1,
      widths,
      width: undefined,
    },
  };
  const cells = info.cells
    .filter((block) => block === first || !ids.includes(block.id))
    .map((block) => (block === first ? merged : block));
  return replaceTable(state, info, cells, merged.id);
}

const isMerged = (cell: AndesRichTextCell | undefined) =>
  (cell?.colspan ?? 1) > 1 || (cell?.rowspan ?? 1) > 1;

export function canSplitCell(state: AndesRichTextState): boolean {
  return isMerged(state.blocks[state.selection.focus.index]?.cell);
}

/** A merged cell back to single ones; its text stays in the first. */
export function splitCell(state: AndesRichTextState): AndesRichTextState {
  const block = state.blocks[state.selection.focus.index];
  const info = tableAt(state);
  if (!block || !info || !isMerged(block.cell)) return state;
  const cells = info.cells.flatMap((cell) =>
    cell === block ? splitBlockOfCells(cell) : [cell],
  );
  return replaceTable(state, info, cells, block.id);
}

/** One merged cell as the single cells it covered, the first keeping its content. */
export function splitBlockOfCells(
  block: AndesRichTextBlock,
): AndesRichTextBlock[] {
  const source = present(block.cell);
  const { top, left, bottom, right } = extent(source);
  const out: AndesRichTextBlock[] = [];
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      const width =
        row === 0 ? (source.widths?.[col - left] ?? source.width) : undefined;
      const cell: AndesRichTextCell = {
        table: source.table,
        row,
        col,
        ...(source.header && row === top ? { header: true } : {}),
        ...(source.each ? { each: source.each } : {}),
        ...(width ? { width } : {}),
      };
      out.push(
        row === top && col === left
          ? { ...block, cell }
          : makeBlock('table-cell', [], { cell, align: block.align }),
      );
    }
  }
  return out;
}

/** Puts a table's cells back, laid out, with the caret at the end of the cell `focusId`. */
function replaceTable(
  state: AndesRichTextState,
  info: NonNullable<ReturnType<typeof tableAt>>,
  cells: readonly AndesRichTextBlock[],
  focusId: string,
): AndesRichTextState {
  const laid = normalizeTables(cells);
  const blocks = [
    ...state.blocks.slice(0, info.first),
    ...laid,
    ...state.blocks.slice(info.last + 1),
  ];
  const index = Math.max(
    blocks.findIndex((block) => block.id === focusId),
    0,
  );
  return {
    blocks,
    selection: caret(index, blockLength(present(blocks[index]))),
    pending: null,
  };
}

/** Which way a cell selection grows. */
export type AndesRichTextCellDirection = 'left' | 'right' | 'up' | 'down';

/**
 * Moves the focus of the selection one cell that way, starting or changing a cell selection.
 * The state itself when there is no cell there.
 */
export function extendCellSelection(
  state: AndesRichTextState,
  direction: AndesRichTextCellDirection,
): AndesRichTextState {
  const info = tableAt(state);
  const { anchor, focus } = state.selection;
  const from = state.blocks[focus.index]?.cell;
  if (!info || !from) return state;
  const own = extent(from);
  const row =
    direction === 'up'
      ? own.top - 1
      : direction === 'down'
        ? own.bottom + 1
        : own.top;
  const col =
    direction === 'left'
      ? own.left - 1
      : direction === 'right'
        ? own.right + 1
        : own.left;
  const found = info.cells.findIndex((block) =>
    overlaps(extent(present(block.cell)), {
      top: row,
      bottom: row,
      left: col,
      right: col,
    }),
  );
  if (found < 0) return state;
  const index = info.first + found;
  const length = (at: number) => blockLength(present(state.blocks[at]));
  if (index === anchor.index) {
    return { ...state, selection: caret(index, length(index)), pending: null };
  }
  const forward = index > anchor.index;
  return {
    ...state,
    selection: {
      anchor: {
        index: anchor.index,
        offset: forward ? 0 : length(anchor.index),
      },
      focus: { index, offset: forward ? length(index) : 0 },
    },
    pending: null,
  };
}

/* ------------------------------------------------- rows and columns, as lists of cells */

const empty = (
  table: string,
  row: number,
  col: number,
  like?: AndesRichTextBlock,
  more: Partial<AndesRichTextCell> = {},
): AndesRichTextBlock =>
  makeBlock('table-cell', [], {
    cell: { table, row, col, ...more },
    align: like?.align,
  });

const at = (
  block: AndesRichTextBlock,
  change: Partial<AndesRichTextCell>,
): AndesRichTextBlock => ({
  ...block,
  cell: { ...present(block.cell), ...change },
});

/** The column widths written back on the cells of the first row. */
function withWidths(
  cells: readonly AndesRichTextBlock[],
  widths: readonly (number | undefined)[],
): AndesRichTextBlock[] {
  return cells.map((block) => {
    const cell = present(block.cell);
    if (cell.row !== 0) return block;
    const span = cell.colspan ?? 1;
    return at(block, {
      width: span === 1 ? widths[cell.col] : undefined,
      widths:
        span === 1
          ? undefined
          : widths.slice(cell.col, cell.col + span).map((w) => w ?? 0),
    });
  });
}

/** An empty row at `row`; a merged cell running through it grows. */
export function cellsWithRow(
  cells: readonly AndesRichTextBlock[],
  row: number,
): AndesRichTextBlock[] {
  const table = present(present(cells[0]).cell).table;
  const covered = new Set<number>();
  const moved = cells.map((block) => {
    const own = extent(present(block.cell));
    if (own.top >= row) return at(block, { row: own.top + 1 });
    if (own.bottom < row) return block;
    for (let c = own.left; c <= own.right; c++) covered.add(c);
    return at(block, { rowspan: own.bottom - own.top + 2 });
  });
  const like = (col: number) =>
    cells.find((block) => {
      const own = extent(present(block.cell));
      return (
        own.left <= col &&
        own.right >= col &&
        (own.bottom === row - 1 || own.top === row)
      );
    });
  for (let col = 0; col < tableSize(cells).cols; col++) {
    if (!covered.has(col)) moved.push(empty(table, row, col, like(col)));
  }
  return moved;
}

/** An empty column at `col`; a merged cell running through it grows. */
export function cellsWithColumn(
  cells: readonly AndesRichTextBlock[],
  col: number,
): AndesRichTextBlock[] {
  const table = present(present(cells[0]).cell).table;
  const covered = new Set<number>();
  const moved = cells.map((block) => {
    const own = extent(present(block.cell));
    if (own.left >= col) return at(block, { col: own.left + 1 });
    if (own.right < col) return block;
    for (let r = own.top; r <= own.bottom; r++) covered.add(r);
    return at(block, { colspan: own.right - own.left + 2 });
  });
  for (let row = 0; row < tableSize(cells).rows; row++) {
    if (covered.has(row)) continue;
    const neighbour = cells.find((block) => {
      const own = extent(present(block.cell));
      return (
        own.top <= row &&
        own.bottom >= row &&
        (own.right === col - 1 || own.left === col)
      );
    })?.cell;
    moved.push(
      empty(table, row, col, undefined, {
        ...(neighbour?.header ? { header: true } : {}),
        ...(neighbour?.each ? { each: neighbour.each } : {}),
      }),
    );
  }
  // Column widths no longer add up: let the table share the space again.
  return withWidths(moved, []);
}

/** Without row `row`; a merged cell keeps its content and covers one row less. */
export function cellsWithoutRow(
  cells: readonly AndesRichTextBlock[],
  row: number,
): AndesRichTextBlock[] {
  const widths = tableWidths(cells);
  const kept = cells.flatMap((block) => {
    const own = extent(present(block.cell));
    const span = own.bottom - own.top + 1;
    if (own.top > row) return [at(block, { row: own.top - 1 })];
    if (own.bottom < row) return [block];
    return span > 1 ? [at(block, { rowspan: span - 1 })] : [];
  });
  return row === 0 ? withWidths(kept, widths) : kept;
}

/** Without column `col`; a merged cell keeps its content and covers one column less. */
export function cellsWithoutColumn(
  cells: readonly AndesRichTextBlock[],
  col: number,
): AndesRichTextBlock[] {
  const widths = tableWidths(cells);
  widths.splice(col, 1);
  const kept = cells.flatMap((block) => {
    const own = extent(present(block.cell));
    const span = own.right - own.left + 1;
    if (own.left > col) return [at(block, { col: own.left - 1 })];
    if (own.right < col) return [block];
    return span > 1 ? [at(block, { colspan: span - 1 })] : [];
  });
  return withWidths(kept, widths);
}
