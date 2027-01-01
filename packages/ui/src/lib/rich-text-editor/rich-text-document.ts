/**
 * Document commands: images, tables, variables, logic blocks, layout blocks, alignment and
 * colour. Pure functions from a state to the next state, like `rich-text-commands.ts`, so every
 * one of them is tested without a browser.
 *
 * A table is a run of `table-cell` blocks sharing a table id, row by row (see
 * `normalizeTables`): the caret moves through cells like through any text, and the commands
 * below add and remove whole rows and columns.
 */
import {
  AndesRichTextAlign,
  AndesRichTextAtom,
  AndesRichTextBlock,
  AndesRichTextBlockExtra,
  AndesRichTextCell,
  AndesRichTextImage,
  AndesRichTextRun,
  AndesRichTextState,
  AndesRichTextTemplateMarker,
  ANDES_RICH_TEXT_ATOM,
  andesRichTextBlockId,
  blockLength,
  blockText,
  caret,
  clampSelection,
  fixListDepths,
  insertionHref,
  isCell,
  isCollapsed,
  isTextBlock,
  makeAtomRun,
  makeBlock,
  mapRuns,
  marksAt,
  normalizeRegions,
  normalizeTables,
  orderedSelection,
  paragraph,
  runNear,
  runStyle,
  clampFontSize,
  sliceRuns,
  spliceRuns,
  tableSize,
} from './rich-text-model';
import {
  cellsWithColumn,
  cellsWithoutColumn,
  cellsWithoutRow,
  cellsWithRow,
  selectedSpans,
  splitBlockOfCells,
  tableAt,
} from './rich-text-table';

export { tableAt };
import { deleteSelection, withPendingSize } from './rich-text-commands';
import {
  andesTemplateParseBlock,
  andesTemplateParseVariable,
  andesTemplateTokens,
} from './rich-text-template';
import { present } from './present';

function done(
  blocks: readonly AndesRichTextBlock[],
  selection: AndesRichTextState['selection'],
): AndesRichTextState {
  const fixed = normalizeRegions(normalizeTables(fixListDepths(blocks)));
  return {
    blocks: fixed,
    selection: clampSelection(fixed, selection),
    pending: null,
  };
}

/** The index of a block by id, or -1. */
export function blockIndexById(state: AndesRichTextState, id: string): number {
  return state.blocks.findIndex((block) => block.id === id);
}

// ---------------------------------------------------------------- object blocks

/**
 * Puts blocks after the block the caret is in (in place of an empty paragraph, and after the
 * whole table when the caret is in a cell), keeping a paragraph after them to type into.
 */
export function insertBlocks(
  state: AndesRichTextState,
  inserted: readonly AndesRichTextBlock[],
): AndesRichTextState {
  if (inserted.length === 0) {
    return state;
  }
  const cleared = isCollapsed(state.selection) ? state : deleteSelection(state);
  const { index, offset } = cleared.selection.focus;
  const blocks = [...cleared.blocks];
  const block = present(blocks[index]);
  let at: number;
  if (isCell(block)) {
    at = index + 1;
    while (
      at < blocks.length &&
      present(blocks[at]).cell?.table === block.cell?.table
    ) {
      at += 1;
    }
  } else if (block.type === 'paragraph' && blockLength(block) === 0) {
    blocks.splice(index, 1);
    at = index;
  } else if (isTextBlock(block) && offset === 0 && blockLength(block) > 0) {
    at = index;
  } else if (isTextBlock(block) && offset < blockLength(block)) {
    // Split the block at the caret: the new blocks go between its two halves.
    blocks[index] = { ...block, runs: sliceRuns(block.runs, 0, offset) };
    blocks.splice(
      index + 1,
      0,
      makeBlock(
        block.type === 'heading' ? 'paragraph' : block.type,
        sliceRuns(block.runs, offset),
        {
          level: block.level,
          list: block.list,
          depth: block.depth,
          align: block.align,
          region: block.region,
        },
      ),
    );
    at = index + 1;
  } else {
    at = index + 1;
  }
  const region = block.region;
  const placed = region
    ? inserted
        .filter((item) => !item.region || item.region.id === region.id)
        .map((item) => (item.region ? item : { ...item, region }))
    : inserted;
  if (placed.length === 0) {
    return state;
  }
  blocks.splice(at, 0, ...placed);
  const after = at + placed.length;
  const next = blocks[after];
  // A paragraph to type into after the new blocks, in the container the caret was in.
  if (
    !next ||
    !isTextBlock(next) ||
    isCell(next) ||
    (next.region?.id ?? '') !== (region?.id ?? '') ||
    (next.region?.col ?? 0) !== (region?.col ?? 0)
  ) {
    blocks.splice(after, 0, makeBlock('paragraph', [], { region }));
  }
  const target =
    isCell(placed[0]) || present(placed[0]).region?.id !== region?.id
      ? at
      : after;
  return done(blocks, caret(target, 0));
}

export function insertImage(
  state: AndesRichTextState,
  image: AndesRichTextImage,
): AndesRichTextState {
  return insertBlocks(state, [makeBlock('image', [], { image })]);
}

/** Changes the attributes of one block (an image, a button, a spacer...). */
export function updateBlock(
  state: AndesRichTextState,
  id: string,
  patch: AndesRichTextBlockExtra,
): AndesRichTextState {
  const index = blockIndexById(state, id);
  if (index === -1) {
    return state;
  }
  const blocks = [...state.blocks];
  blocks[index] = { ...present(blocks[index]), ...patch, id };
  return done(blocks, state.selection);
}

/** Removes one block; the caret goes to the block that takes its place. */
export function removeBlockById(
  state: AndesRichTextState,
  id: string,
): AndesRichTextState {
  const index = blockIndexById(state, id);
  if (index === -1) {
    return state;
  }
  const blocks = state.blocks.filter((_, i) => i !== index);
  if (blocks.length === 0) {
    return done([paragraph()], caret(0, 0));
  }
  const target = Math.min(index, blocks.length - 1);
  return done(blocks, caret(target, 0));
}

/** Moves the caret onto an object block (selecting it, for its toolbar and Delete). */
export function selectBlock(
  state: AndesRichTextState,
  id: string,
): AndesRichTextState {
  const index = blockIndexById(state, id);
  return index === -1
    ? state
    : { ...state, selection: caret(index, 0), pending: null };
}

// ---------------------------------------------------------------- alignment and colour

/** Aligns the selected paragraphs, headings and cells. */
export function setAlign(
  state: AndesRichTextState,
  align: AndesRichTextAlign,
): AndesRichTextState {
  const chosen = new Set(selectedSpans(state).map((span) => span.index));
  const blocks = state.blocks.map((block, i) => {
    if (!chosen.has(i)) return block;
    if (
      block.type !== 'paragraph' &&
      block.type !== 'heading' &&
      !isCell(block)
    ) {
      return block;
    }
    const next: AndesRichTextBlock = { ...block, align };
    if (align === 'left') {
      const copy: {
        -readonly [K in keyof AndesRichTextBlock]?: AndesRichTextBlock[K];
      } = { ...next };
      delete copy.align;
      return copy as AndesRichTextBlock;
    }
    return next;
  });
  return { ...state, blocks };
}

/** The alignment of the block the caret is in. */
export function alignAt(state: AndesRichTextState): AndesRichTextAlign {
  return state.blocks[state.selection.focus.index]?.align ?? 'left';
}

/** Colours the selected text (`null` takes the colour off). */
export function setColor(
  state: AndesRichTextState,
  kind: 'color' | 'highlight',
  color: string | null,
): AndesRichTextState {
  if (isCollapsed(state.selection)) {
    return state;
  }
  const spans = new Map(selectedSpans(state).map((span) => [span.index, span]));
  const blocks = state.blocks.map((block, i) => {
    const span = spans.get(i);
    if (!span || !isTextBlock(block) || block.type === 'code') {
      return block;
    }
    const { from, to } = span;
    return {
      ...block,
      runs: mapRuns(block.runs, from, to, (run) => {
        const next: {
          -readonly [K in keyof AndesRichTextRun]: AndesRichTextRun[K];
        } = { ...run };
        if (color) {
          next[kind] = color;
        } else {
          delete next[kind];
        }
        return next;
      }),
    };
  });
  return { ...state, blocks };
}

// ---------------------------------------------------------------- text size

/** Sizes the selected text, or what is typed next at a caret; `null` is the default size. */
export function setFontSize(
  state: AndesRichTextState,
  size: number | null,
): AndesRichTextState {
  const value = size === null ? null : (clampFontSize(size) ?? null);
  if (isCollapsed(state.selection)) {
    const block = state.blocks[state.selection.focus.index];
    if (!block || block.type === 'code' || !isTextBlock(block)) return state;
    return { ...state, pendingSize: { ...state.selection.focus, value } };
  }
  const spans = new Map(selectedSpans(state).map((span) => [span.index, span]));
  let changed = false;
  const blocks = state.blocks.map((block, i) => {
    const span = spans.get(i);
    if (!span || !isTextBlock(block) || block.type === 'code') return block;
    const runs = mapRuns(block.runs, span.from, span.to, (run) => {
      if (run.fontSize === (value ?? undefined)) return run;
      changed = true;
      const next: {
        -readonly [K in keyof AndesRichTextRun]: AndesRichTextRun[K];
      } = { ...run };
      if (value === null) delete next.fontSize;
      else next.fontSize = value;
      return next;
    });
    return { ...block, runs };
  });
  return changed ? { ...state, blocks } : state;
}

/**
 * The size of the selected text or of what would be typed: `null` for the default, `undefined`
 * when the selection mixes sizes.
 */
export function fontSizeAt(
  state: AndesRichTextState,
): number | null | undefined {
  if (isCollapsed(state.selection)) {
    const { index, offset } = state.selection.focus;
    const block = state.blocks[index];
    if (!block) return null;
    const near = runStyle(runNear(block.runs, offset));
    return withPendingSize(state, index, offset, near).fontSize ?? null;
  }
  const found = new Set<number | null>();
  for (const { index, from, to } of selectedSpans(state)) {
    for (const run of sliceRuns(present(state.blocks[index]).runs, from, to)) {
      found.add(run.fontSize ?? null);
    }
  }
  if (found.size > 1) return undefined;
  return [...found][0] ?? null;
}

// ---------------------------------------------------------------- variables

/** Inserts a variable chip at the caret (replacing the selection). */
export function insertVariable(
  state: AndesRichTextState,
  atom: AndesRichTextAtom,
): AndesRichTextState {
  const cleared = deleteSelection(state);
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  if (!isTextBlock(block)) {
    const blocks = [...cleared.blocks];
    blocks.splice(index + 1, 0, paragraph());
    return insertVariable(done(blocks, caret(index + 1, 0)), atom);
  }
  if (block.type === 'code') {
    return state;
  }
  const marks = cleared.pending ?? marksAt(block.runs, offset);
  const href = insertionHref(block.runs, offset);
  const near = runNear(block.runs, offset);
  const run = makeAtomRun(
    atom,
    marks,
    href,
    withPendingSize(cleared, index, offset, runStyle(near)),
  );
  const runs = spliceRuns(block.runs, offset, offset, [run]);
  const blocks = [...cleared.blocks];
  blocks[index] = { ...block, runs };
  return done(blocks, caret(index, offset + 1));
}

/** The variable chip at a position: the one just after `offset` (or just before it). */
export function atomAt(
  block: AndesRichTextBlock | undefined,
  offset: number,
): { offset: number; atom: AndesRichTextAtom } | null {
  if (!block) return null;
  const after = sliceRuns(block.runs, offset, offset + 1)[0];
  if (after?.atom) return { offset, atom: after.atom };
  const before = sliceRuns(block.runs, Math.max(offset - 1, 0), offset)[0];
  if (before?.atom && offset > 0)
    return { offset: offset - 1, atom: before.atom };
  return null;
}

/** Replaces the chip at `offset` of a block with another one (`null` removes it). */
export function updateVariable(
  state: AndesRichTextState,
  blockId: string,
  offset: number,
  atom: AndesRichTextAtom | null,
): AndesRichTextState {
  const index = blockIndexById(state, blockId);
  const block = state.blocks[index];
  const current = block
    ? sliceRuns(block.runs, offset, offset + 1)[0]
    : undefined;
  if (!block || !current?.atom) {
    return state;
  }
  const runs = atom
    ? spliceRuns(block.runs, offset, offset + 1, [
        makeAtomRun(atom, current.marks, current.href, runStyle(current)),
      ])
    : spliceRuns(block.runs, offset, offset + 1, []);
  const blocks = [...state.blocks];
  blocks[index] = { ...block, runs };
  return done(blocks, caret(index, atom ? offset + 1 : offset));
}

/**
 * What is being typed after an opening `{{` (or the trigger character) before the caret: the
 * offset it starts at and the query so far, for the suggestion list. `null` when the caret is
 * not in one.
 */
export function variableQuery(
  state: AndesRichTextState,
  trigger = '{{',
): { index: number; from: number; query: string } | null {
  if (!isCollapsed(state.selection)) return null;
  const { index, offset } = state.selection.focus;
  const block = state.blocks[index];
  if (!block || !isTextBlock(block) || block.type === 'code') return null;
  const text = blockText(block).slice(0, offset);
  const from = text.lastIndexOf(trigger);
  if (from === -1) return null;
  const query = text.slice(from + trigger.length);
  if (
    query.length > 60 ||
    query.includes('}') ||
    query.includes('\n') ||
    query.includes(ANDES_RICH_TEXT_ATOM)
  ) {
    return null;
  }
  // A single-character trigger such as `@` only starts at a word start.
  if (trigger.length === 1 && from > 0 && !/\s/.test(text[from - 1] ?? ''))
    return null;
  for (const char of query.trimStart()) {
    const ok = /[\p{L}\p{N}_.[\]@$ ]/u.test(char);
    if (!ok) return null;
  }
  return { index, from, query: query.trim() };
}

/** Replaces the typed `{{query` (from `variableQuery`) with a chip. */
export function completeVariable(
  state: AndesRichTextState,
  query: { index: number; from: number },
  atom: AndesRichTextAtom,
): AndesRichTextState {
  const offset = state.selection.focus.offset;
  const selected: AndesRichTextState = {
    ...state,
    selection: {
      anchor: { index: query.index, offset: query.from },
      focus: { index: query.index, offset },
    },
  };
  return insertVariable(selected, atom);
}

/**
 * After `}}` is typed: a complete `{{ path }}` token just before the caret becomes a chip, and a
 * paragraph holding only a logic token (`{{#if x}}`) becomes that marker. `null` otherwise.
 */
export function convertTypedToken(
  state: AndesRichTextState,
): AndesRichTextState | null {
  if (!isCollapsed(state.selection)) return null;
  const { index, offset } = state.selection.focus;
  const block = state.blocks[index];
  if (!block || !isTextBlock(block) || block.type === 'code') return null;
  const text = blockText(block);
  if (!text.slice(0, offset).endsWith('}}')) return null;
  const open = text.lastIndexOf('{{', offset - 2);
  if (open === -1) return null;
  const tokens = andesTemplateTokens(text.slice(open, offset));
  if (tokens.length !== 1 || present(tokens[0]).start !== 0) return null;
  const inner = present(tokens[0]).inner;
  const marker = andesTemplateParseBlock(inner);
  if (marker) {
    if (open !== 0 || offset !== text.length || block.type !== 'paragraph')
      return null;
    const blocks = [...state.blocks];
    blocks[index] = makeBlock('template', [], {
      template: marker,
      id: block.id,
    });
    if (
      index === blocks.length - 1 ||
      !isTextBlock(present(blocks[index + 1]))
    ) {
      blocks.splice(index + 1, 0, paragraph());
    }
    return done(blocks, caret(index + 1, 0));
  }
  const variable = andesTemplateParseVariable(inner);
  if (!variable) return null;
  const range: AndesRichTextState = {
    ...state,
    selection: { anchor: { index, offset: open }, focus: { index, offset } },
  };
  return insertVariable(range, variable);
}

// ---------------------------------------------------------------- logic blocks

/**
 * Wraps the selected blocks (or the caret's block) in a condition or a loop: a start marker
 * before them and an end marker after. Inside a table the row repeats instead (see
 * `setRowEach`).
 */
export function wrapInLogic(
  state: AndesRichTextState,
  kind: 'if' | 'each',
  expr: string,
): AndesRichTextState {
  const { start, end } = orderedSelection(state.selection);
  let from = start.index;
  let to =
    end.index > start.index && end.offset === 0 ? end.index - 1 : end.index;
  // Never cut a table in two: widen the range to whole tables.
  const table = (i: number) => state.blocks[i]?.cell?.table;
  while (from > 0 && table(from) && table(from - 1) === table(from)) from -= 1;
  while (
    to < state.blocks.length - 1 &&
    table(to) &&
    table(to + 1) === table(to)
  )
    to += 1;
  const blocks = [...state.blocks];
  const region = blocks[from]?.region;
  const opener = makeBlock('template', [], {
    template: { kind, expr },
    region,
  });
  const closer = makeBlock('template', [], {
    template: { kind: 'end' },
    region,
  });
  blocks.splice(to + 1, 0, closer);
  blocks.splice(from, 0, opener);
  const inside = present(blocks[from + 1]);
  if (to + 2 >= blocks.length - 1 && blocks[blocks.length - 1] === closer) {
    blocks.push(paragraph());
  }
  return done(
    blocks,
    isTextBlock(inside)
      ? {
          anchor: { index: start.index + 1, offset: start.offset },
          focus: { index: end.index + 1, offset: end.offset },
        }
      : caret(from, 0),
  );
}

/** Adds an "otherwise" part to the condition the caret is in, before the caret's block. */
export function insertElse(state: AndesRichTextState): AndesRichTextState {
  const index = state.selection.focus.index;
  return done(
    [
      ...state.blocks.slice(0, index),
      makeBlock('template', [], { template: { kind: 'else' } }),
      ...state.blocks.slice(index),
    ],
    caret(index + 1, state.selection.focus.offset),
  );
}

/** Changes the condition or loop of a marker. */
export function setMarker(
  state: AndesRichTextState,
  id: string,
  marker: AndesRichTextTemplateMarker,
): AndesRichTextState {
  return updateBlock(state, id, { template: marker });
}

/**
 * Removes a logic block's markers and keeps what was inside it: the start marker given, its
 * matching end and any `else` of its own level.
 */
export function unwrapLogic(
  state: AndesRichTextState,
  id: string,
): AndesRichTextState {
  const index = blockIndexById(state, id);
  const block = state.blocks[index];
  if (!block?.template) return state;
  const drop = new Set<number>([index]);
  if (block.template.kind === 'if' || block.template.kind === 'each') {
    let depth = 0;
    for (let i = index + 1; i < state.blocks.length; i++) {
      const kind = present(state.blocks[i]).template?.kind;
      if (kind === 'if' || kind === 'each') depth += 1;
      else if (kind === 'else' && depth === 0) drop.add(i);
      else if (kind === 'end') {
        if (depth === 0) {
          drop.add(i);
          break;
        }
        depth -= 1;
      }
    }
  }
  const blocks = state.blocks.filter((_, i) => !drop.has(i));
  return done(
    blocks.length > 0 ? blocks : [paragraph()],
    caret(Math.min(index, blocks.length - 1), 0),
  );
}

/** For rendering: how deep each block sits in logic blocks (markers count their own level). */
export function logicDepths(
  blocks: readonly AndesRichTextBlock[],
): Map<string, number> {
  const out = new Map<string, number>();
  let depth = 0;
  for (const block of blocks) {
    const kind = block.template?.kind;
    if (kind === 'end') depth = Math.max(depth - 1, 0);
    out.set(block.id, kind === 'else' ? Math.max(depth - 1, 0) : depth);
    if (kind === 'if' || kind === 'each') depth += 1;
  }
  return out;
}

// ---------------------------------------------------------------- tables

/** A new table: `rows` by `cols` empty cells, the first row a header row when asked. */
export function makeTable(
  rows: number,
  cols: number,
  header = true,
  texts: readonly (readonly string[])[] = [],
): AndesRichTextBlock[] {
  const table = andesRichTextBlockId();
  const out: AndesRichTextBlock[] = [];
  for (let r = 0; r < Math.max(1, rows); r++) {
    for (let c = 0; c < Math.max(1, cols); c++) {
      const cell: AndesRichTextCell = {
        table,
        row: r,
        col: c,
        ...(header && r === 0 ? { header: true } : {}),
      };
      const text = texts[r]?.[c] ?? '';
      out.push(
        makeBlock('table-cell', text ? [{ text, marks: [] }] : [], { cell }),
      );
    }
  }
  return out;
}

export function insertTable(
  state: AndesRichTextState,
  rows: number,
  cols: number,
  header = true,
): AndesRichTextState {
  return insertBlocks(state, makeTable(rows, cols, header));
}

/** Puts the table's cells back, laid out, with the caret in the cell covering `focus`. */
function rebuildTable(
  state: AndesRichTextState,
  info: NonNullable<ReturnType<typeof tableAt>>,
  cells: readonly AndesRichTextBlock[],
  focus: { row: number; col: number },
): AndesRichTextState {
  if (cells.length === 0) {
    return removeTable(state, info.first);
  }
  const laid = normalizeTables(cells);
  const blocks = [
    ...state.blocks.slice(0, info.first),
    ...laid,
    ...state.blocks.slice(info.last + 1),
  ];
  const size = tableSize(laid);
  const row = Math.max(0, Math.min(focus.row, size.rows - 1));
  const col = Math.max(0, Math.min(focus.col, size.cols - 1));
  const found = laid.findIndex(({ cell }) => {
    if (!cell) return false;
    return (
      cell.row <= row &&
      row < cell.row + (cell.rowspan ?? 1) &&
      cell.col <= col &&
      col < cell.col + (cell.colspan ?? 1)
    );
  });
  return done(blocks, caret(info.first + Math.max(found, 0), 0));
}

export function addRow(
  state: AndesRichTextState,
  where: 'above' | 'below',
): AndesRichTextState {
  const info = tableAt(state);
  if (!info) return state;
  const span = state.blocks[state.selection.focus.index]?.cell?.rowspan ?? 1;
  const at = where === 'above' ? info.row : info.row + span;
  return rebuildTable(state, info, cellsWithRow(info.cells, at), {
    row: at,
    col: info.col,
  });
}

export function addColumn(
  state: AndesRichTextState,
  where: 'before' | 'after',
): AndesRichTextState {
  const info = tableAt(state);
  if (!info) return state;
  const span = state.blocks[state.selection.focus.index]?.cell?.colspan ?? 1;
  const at = where === 'before' ? info.col : info.col + span;
  return rebuildTable(state, info, cellsWithColumn(info.cells, at), {
    row: info.row,
    col: at,
  });
}

export function deleteRow(state: AndesRichTextState): AndesRichTextState {
  const info = tableAt(state);
  if (!info) return state;
  return rebuildTable(state, info, cellsWithoutRow(info.cells, info.row), {
    row: info.row,
    col: info.col,
  });
}

export function deleteColumn(state: AndesRichTextState): AndesRichTextState {
  const info = tableAt(state);
  if (!info) return state;
  if (info.cols <= 1) return removeTable(state, info.first);
  return rebuildTable(state, info, cellsWithoutColumn(info.cells, info.col), {
    row: info.row,
    col: info.col,
  });
}

/** Removes the whole table the caret (or `index`) is in. */
export function removeTable(
  state: AndesRichTextState,
  index = state.selection.focus.index,
): AndesRichTextState {
  const info = tableAt(state, index);
  if (!info) return state;
  const blocks = [
    ...state.blocks.slice(0, info.first),
    ...state.blocks.slice(info.last + 1),
  ];
  if (blocks.length === 0) return done([paragraph()], caret(0, 0));
  const target = Math.min(info.first, blocks.length - 1);
  return done(blocks, caret(target, 0));
}

/** Makes the first row a header row, or a plain row again. */
export function toggleHeaderRow(state: AndesRichTextState): AndesRichTextState {
  const info = tableAt(state);
  if (!info) return state;
  const on = !info.cells
    .filter((cell) => cell.cell?.row === 0)
    .every((cell) => cell.cell?.header);
  const blocks = state.blocks.map((block, i) => {
    if (i < info.first || i > info.last || block.cell?.row !== 0) return block;
    const cell: AndesRichTextCell = { ...block.cell };
    if (on) {
      return { ...block, cell: { ...cell, header: true } };
    }
    const copy: {
      -readonly [K in keyof AndesRichTextCell]?: AndesRichTextCell[K];
    } = { ...cell };
    delete copy.header;
    return { ...block, cell: copy as AndesRichTextCell };
  });
  return { ...state, blocks };
}

export function hasHeaderRow(state: AndesRichTextState): boolean {
  const info = tableAt(state);
  return (
    !!info &&
    info.cells
      .filter((cell) => cell.cell?.row === 0)
      .every((cell) => cell.cell?.header)
  );
}

/** Repeats the caret's row once per item of a list (`items as item`), or stops repeating it. */
export function setRowEach(
  state: AndesRichTextState,
  expr: string | null,
): AndesRichTextState {
  const found = tableAt(state);
  if (!found) return state;
  const repeat = !!expr && expr.trim() !== '';
  // A merged cell cannot run into or out of a repeated row: it goes back to single cells.
  const crossing = (cell: AndesRichTextBlock) =>
    repeat &&
    !!cell.cell &&
    (cell.cell.rowspan ?? 1) > 1 &&
    cell.cell.row <= found.row &&
    found.row < cell.cell.row + (cell.cell.rowspan ?? 1);
  let current = state;
  if (found.cells.some(crossing)) {
    const cells = found.cells.flatMap((cell) =>
      crossing(cell) ? splitBlockOfCells(cell) : [cell],
    );
    current = rebuildTable(state, found, cells, found);
  }
  const info = present(tableAt(current));
  const blocks = current.blocks.map((block, i) => {
    if (i < info.first || i > info.last || block.cell?.row !== found.row)
      return block;
    const copy: {
      -readonly [K in keyof AndesRichTextCell]?: AndesRichTextCell[K];
    } = { ...block.cell };
    if (expr && expr.trim() !== '') {
      copy.each = expr.trim();
    } else {
      delete copy.each;
    }
    return { ...block, cell: copy as AndesRichTextCell };
  });
  return { ...current, blocks };
}

/**
 * Tab and Shift+Tab inside a table: the next or previous cell (with its text selected, like a
 * spreadsheet), and a new row after the last cell. `null` outside a table.
 */
export function moveCell(
  state: AndesRichTextState,
  direction: 1 | -1,
): AndesRichTextState | null {
  const info = tableAt(state);
  if (!info) return null;
  const index = state.selection.focus.index;
  if (direction === 1 && index === info.last) {
    // A new row at the bottom of the table, whatever the last cell covers.
    return rebuildTable(state, info, cellsWithRow(info.cells, info.rows), {
      row: info.rows,
      col: info.col,
    });
  }
  if (direction === -1 && index === info.first) {
    return state;
  }
  const target = index + direction;
  return {
    ...state,
    selection: {
      anchor: { index: target, offset: 0 },
      focus: {
        index: target,
        offset: blockLength(present(state.blocks[target])),
      },
    },
    pending: null,
  };
}

/** A pasted spreadsheet range (tab-separated lines) as a table, or `null` when it is not one. */
export function tableFromTsv(text: string): AndesRichTextBlock[] | null {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  if (lines.length < 1 || !lines.every((line) => line.includes('\t'))) {
    return null;
  }
  const rows = lines.map((line) => line.split('\t'));
  const cols = Math.max(...rows.map((row) => row.length));
  if (cols < 2) return null;
  return makeTable(rows.length, cols, false, rows);
}

// ---------------------------------------------------------------- columns

/** The column layouts offered: equal columns and the usual ratios. */
export type AndesRichTextColumnsPreset =
  '2' | '3' | '4' | '30-70' | '70-30' | '25-50-25' | '33-67' | '67-33';

/** The number of columns and their widths for a preset. */
export function columnsOf(preset: AndesRichTextColumnsPreset): {
  cols: number;
  widths?: number[] | undefined;
} {
  if (preset === '2' || preset === '3' || preset === '4') {
    return { cols: Number(preset) };
  }
  const widths = preset.split('-').map(Number);
  return { cols: widths.length, widths };
}

/**
 * A columns row, each column holding the given blocks (an empty paragraph when none), ready
 * to insert.
 */
export function makeColumns(
  preset: AndesRichTextColumnsPreset,
  contents: readonly (readonly AndesRichTextBlock[])[] = [],
  extra: {
    gap?: number | undefined;
    valign?: 'top' | 'middle' | 'bottom' | undefined;
    border?: boolean | undefined;
  } = {},
): AndesRichTextBlock[] {
  const { cols, widths } = columnsOf(preset);
  const id = andesRichTextBlockId();
  const out: AndesRichTextBlock[] = [];
  for (let col = 0; col < cols; col++) {
    const region = {
      id,
      col,
      cols,
      ...(widths ? { widths } : {}),
      ...(extra.gap !== undefined ? { gap: extra.gap } : {}),
      ...(extra.valign && extra.valign !== 'top'
        ? { valign: extra.valign }
        : {}),
      ...(extra.border ? { border: true } : {}),
    };
    const blocks = contents[col]?.length ? contents[col] : [paragraph()];
    const table = new Map<string, string>();
    for (const block of present(blocks)) {
      const cell = block.cell
        ? {
            ...block.cell,
            table:
              table.get(block.cell.table) ??
              table
                .set(block.cell.table, andesRichTextBlockId())
                .get(block.cell.table) ??
              block.cell.table,
          }
        : undefined;
      out.push({
        ...block,
        id: andesRichTextBlockId(),
        region,
        ...(cell ? { cell } : {}),
      });
    }
  }
  return normalizeRegions(out);
}

/** Inserts a columns row after the caret's block (not inside another columns row). */
export function insertColumns(
  state: AndesRichTextState,
  preset: AndesRichTextColumnsPreset,
  contents: readonly (readonly AndesRichTextBlock[])[] = [],
): AndesRichTextState {
  const block = state.blocks[state.selection.focus.index];
  if (block?.region) {
    return state;
  }
  const columns = makeColumns(preset, contents);
  const next = insertBlocks(state, columns);
  const first = next.blocks.findIndex(
    (b) => b.region?.id === present(columns[0]).region?.id,
  );
  return first === -1 ? next : { ...next, selection: caret(first, 0) };
}

/** The columns row the caret (or block `index`) is in. */
export function regionAt(
  state: AndesRichTextState,
  index = state.selection.focus.index,
): {
  id: string;
  first: number;
  last: number;
  cols: number;
  col: number;
  widths: number[];
} | null {
  const block = state.blocks[index];
  const region = block?.region;
  if (!region) return null;
  let first = index;
  while (first > 0 && present(state.blocks[first - 1]).region?.id === region.id)
    first -= 1;
  let last = index;
  while (
    last < state.blocks.length - 1 &&
    present(state.blocks[last + 1]).region?.id === region.id
  )
    last += 1;
  return {
    id: region.id,
    first,
    last,
    cols: region.cols,
    col: region.col,
    widths: region.widths
      ? [...region.widths]
      : new Array(region.cols).fill(100 / region.cols),
  };
}

/** Changes the layout of a columns row (widths, gap, vertical alignment, border, count). */
export function setColumnsLayout(
  state: AndesRichTextState,
  id: string,
  patch: {
    widths?: readonly number[] | null | undefined;
    gap?: number | undefined;
    valign?: 'top' | 'middle' | 'bottom' | undefined;
    border?: boolean | undefined;
    preset?: AndesRichTextColumnsPreset | undefined;
  },
): AndesRichTextState {
  const preset = patch.preset ? columnsOf(patch.preset) : null;
  const blocks = state.blocks.map((block) => {
    if (block.region?.id !== id) return block;
    const region: Record<string, unknown> = { ...block.region };
    if (preset) {
      region['cols'] = preset.cols;
      region['widths'] = preset.widths;
      // Blocks of a column that no longer exists move to the last one.
      region['col'] = Math.min(block.region.col, preset.cols - 1);
    }
    if (patch.widths === null) delete region['widths'];
    else if (patch.widths) region['widths'] = [...patch.widths];
    if (patch.gap !== undefined) region['gap'] = patch.gap;
    if (patch.valign !== undefined) region['valign'] = patch.valign;
    if (patch.border !== undefined) region['border'] = patch.border;
    return {
      ...block,
      region: region as unknown as AndesRichTextBlock['region'],
    };
  });
  return done(blocks, state.selection);
}

/** Takes the blocks out of their columns (one after the other) or deletes the row. */
export function removeColumns(
  state: AndesRichTextState,
  id: string,
  keepContent: boolean,
): AndesRichTextState {
  const blocks = keepContent
    ? state.blocks.map((block) => {
        if (block.region?.id !== id) return block;
        const copy = { ...block };
        delete (copy as { region?: unknown | undefined }).region;
        return copy;
      })
    : state.blocks.filter((block) => block.region?.id !== id);
  const list = blocks.length > 0 ? blocks : [paragraph()];
  return done(
    list,
    caret(Math.min(state.selection.focus.index, list.length - 1), 0),
  );
}

/** Tab and Shift+Tab inside columns: the next or previous column. `null` outside columns. */
export function moveColumn(
  state: AndesRichTextState,
  direction: 1 | -1,
): AndesRichTextState | null {
  const info = regionAt(state);
  if (!info) return null;
  const target = info.col + direction;
  if (target < 0 || target >= info.cols) return null;
  const indexes = state.blocks
    .map((block, i) =>
      block.region?.id === info.id && block.region.col === target ? i : -1,
    )
    .filter((i) => i !== -1);
  if (indexes.length === 0) return null;
  const index = direction === 1 ? indexes[0] : indexes[indexes.length - 1];
  const block = present(state.blocks[present(index)]);
  return {
    ...state,
    selection: caret(
      present(index),
      direction === 1 ? 0 : isTextBlock(block) ? blockLength(block) : 0,
    ),
    pending: null,
  };
}

// ---------------------------------------------------------------- paragraph layout

export interface AndesRichTextLayoutPatch {
  readonly indent?: 1 | -1 | undefined;
  readonly hanging?: boolean | undefined;
  readonly spaceBefore?: number | null | undefined;
  readonly spaceAfter?: number | null | undefined;
  readonly keepNext?: boolean | undefined;
  readonly breakBefore?: boolean | undefined;
  readonly tone?: AndesRichTextBlock['tone'] | null | undefined;
}

/** Changes the paragraph attributes of the selected paragraphs and headings. */
export function setLayout(
  state: AndesRichTextState,
  patch: AndesRichTextLayoutPatch,
): AndesRichTextState {
  const { start, end } = orderedSelection(state.selection);
  const blocks = state.blocks.map((block, i) => {
    if (i < start.index || i > end.index) return block;
    if (
      block.type !== 'paragraph' &&
      block.type !== 'heading' &&
      block.type !== 'quote'
    ) {
      return block;
    }
    const next: Record<string, unknown> = { ...block };
    if (patch.indent) {
      const value = Math.max(
        0,
        Math.min((block.indent ?? 0) + patch.indent, 8),
      );
      if (value === 0) delete next['indent'];
      else next['indent'] = value;
    }
    for (const key of ['hanging', 'keepNext', 'breakBefore'] as const) {
      if (patch[key] !== undefined) {
        if (patch[key]) next[key] = true;
        else delete next[key];
      }
    }
    for (const key of ['spaceBefore', 'spaceAfter'] as const) {
      const value = patch[key];
      if (value === null) delete next[key];
      else if (value !== undefined)
        next[key] = Math.max(0, Math.min(value, 200));
    }
    if (patch.tone !== undefined && block.type === 'paragraph') {
      if (patch.tone) next['tone'] = patch.tone;
      else delete next['tone'];
    }
    return next as unknown as AndesRichTextBlock;
  });
  return { ...state, blocks };
}
