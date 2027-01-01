/**
 * The editing commands: pure functions from a state to the next state. Nothing here touches the
 * DOM, so every behaviour of the editor (typing, Enter, Backspace, formatting, lists, links,
 * pasting) is unit-tested directly. The component only translates browser events into these
 * calls and renders the result.
 */
import {
  AndesRichTextBlock,
  AndesRichTextHeadingLevel,
  AndesRichTextMark,
  AndesRichTextPoint,
  AndesRichTextRun,
  AndesRichTextRunStyle,
  AndesRichTextSelection,
  AndesRichTextState,
  andesRichTextBlockId,
  blockLength,
  blockText,
  caret,
  clampSelection,
  codeRuns,
  fixListDepths,
  insertionHref,
  isCell,
  layoutOf,
  normalizeRegions,
  sameContainer,
  normalizeTables,
  runNear,
  runStyle,
  stripAtomCharacters,
  isCollapsed,
  isTextBlock,
  linkAt,
  makeAtomRun,
  makeBlock,
  makeRun,
  mapRuns,
  marksAt,
  normalizeMarks,
  normalizeRuns,
  orderedSelection,
  paragraph,
  plainTextToBlocks,
  point,
  retypeBlock,
  runsLength,
  runsText,
  sliceRuns,
  spliceRuns,
  stepCharacter,
  stepWord,
  ANDES_RICH_TEXT_MAX_LIST_DEPTH,
} from './rich-text-model';
import { selectedCells, selectedSpans } from './rich-text-table';
import { andesRichTextSanitizeUrl } from './rich-text-url';
import { present } from './present';

/** The block kinds the toolbar's block menu and the shortcuts choose between. */
export type AndesRichTextBlockKey =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'quote'
  | 'bullet'
  | 'ordered'
  | 'task'
  | 'code'
  | 'divider';

export type AndesRichTextDeleteUnit = 'character' | 'word' | 'line';

function done(
  blocks: readonly AndesRichTextBlock[],
  selection: AndesRichTextSelection,
  pending: AndesRichTextState['pending'] = null,
): AndesRichTextState {
  const fixed = normalizeRegions(normalizeTables(fixListDepths(blocks)));
  return {
    blocks: fixed,
    selection: clampSelection(fixed, selection),
    pending,
  };
}

function replaceAt(
  blocks: readonly AndesRichTextBlock[],
  index: number,
  replacement: AndesRichTextBlock,
): AndesRichTextBlock[] {
  const next = [...blocks];
  next[index] = replacement;
  return next;
}

/** The blocks a selection touches; a range that ends at the very start of a block skips it. */
function touchedRange(state: AndesRichTextState): [number, number] {
  const { start, end } = orderedSelection(state.selection);
  const last =
    end.index > start.index && end.offset === 0 ? end.index - 1 : end.index;
  return [start.index, last];
}

// ---------------------------------------------------------------- queries

export function blockKeyOf(block: AndesRichTextBlock): AndesRichTextBlockKey {
  switch (block.type) {
    case 'heading':
      return `h${block.level ?? 1}` as AndesRichTextBlockKey;
    case 'list-item':
      return block.list ?? 'bullet';
    case 'paragraph':
    case 'quote':
    case 'code':
    case 'divider':
      return block.type;
    default:
      return 'paragraph';
  }
}

/** The kind of the block the caret is in. */
export function currentBlockKey(
  state: AndesRichTextState,
): AndesRichTextBlockKey {
  return blockKeyOf(present(state.blocks[state.selection.focus.index]));
}

/** The marks that are on for the caret, or on across the whole selection. */
export function activeMarks(
  state: AndesRichTextState,
): readonly AndesRichTextMark[] {
  const { start } = orderedSelection(state.selection);
  if (isCollapsed(state.selection)) {
    const block = present(state.blocks[start.index]);
    return block.type === 'code'
      ? []
      : (state.pending ?? marksAt(block.runs, start.offset));
  }
  let common: readonly AndesRichTextMark[] | null = null;
  for (const { index, from, to } of selectedSpans(state)) {
    const block = present(state.blocks[index]);
    if (block.type === 'code' || !isTextBlock(block)) {
      continue;
    }
    const runs = sliceRuns(block.runs, from, to);
    for (const run of runs) {
      common =
        common === null
          ? run.marks
          : common.filter((mark) => run.marks.includes(mark));
    }
  }
  return common ?? [];
}

export function isMarkActive(
  state: AndesRichTextState,
  mark: AndesRichTextMark,
): boolean {
  return activeMarks(state).includes(mark);
}

/** The link under the caret, or one that the whole selection is in. */
export function linkAtSelection(
  state: AndesRichTextState,
): { href: string; text: string } | null {
  const { start, end } = orderedSelection(state.selection);
  if (start.index !== end.index) {
    return null;
  }
  const block = present(state.blocks[start.index]);
  if (!isTextBlock(block)) {
    return null;
  }
  const span = linkAt(block.runs, start.offset);
  if (!span || end.offset > span.to) {
    return null;
  }
  return {
    href: span.href,
    text: runsText(sliceRuns(block.runs, span.from, span.to)),
  };
}

/** The text the selection covers, within one block, for a link that is about to be made. */
export function selectedText(state: AndesRichTextState): string {
  const { start, end } = orderedSelection(state.selection);
  if (start.index !== end.index) {
    return '';
  }
  return runsText(
    sliceRuns(
      present(state.blocks[start.index]).runs,
      start.offset,
      end.offset,
    ),
  );
}

// ---------------------------------------------------------------- deleting

/** Deletes the selected range; the head of the first block and the tail of the last join. */
export function deleteSelection(state: AndesRichTextState): AndesRichTextState {
  if (isCollapsed(state.selection)) {
    return state;
  }
  const { start, end } = orderedSelection(state.selection);
  const first = present(state.blocks[start.index]);
  const last = present(state.blocks[end.index]);
  if (start.index === end.index) {
    if (!isTextBlock(first)) {
      return state;
    }
    const runs = spliceRuns(first.runs, start.offset, end.offset, []);
    return done(
      replaceAt(state.blocks, start.index, { ...first, runs }),
      caret(start.index, start.offset),
      state.pending,
    );
  }
  const cells = selectedCells(state);
  if (cells) {
    return clearCells(state, cells.ids);
  }
  if (
    state.blocks
      .slice(start.index, end.index + 1)
      .some((block) => isCell(block) || !sameContainer(block, first))
  ) {
    return clearAcrossCells(state, start, end);
  }
  const head = isTextBlock(first) ? sliceRuns(first.runs, 0, start.offset) : [];
  const tail = isTextBlock(last) ? sliceRuns(last.runs, end.offset) : [];
  const base = isTextBlock(first)
    ? first
    : isTextBlock(last)
      ? last
      : paragraph();
  const merged: AndesRichTextBlock = {
    ...base,
    runs:
      present(base).type === 'code'
        ? codeRuns([...head, ...tail])
        : normalizeRuns([...head, ...tail]),
  };
  const blocks = [...state.blocks];
  blocks.splice(start.index, end.index - start.index + 1, merged);
  return done(blocks, caret(start.index, runsLength(head)), state.pending);
}

/** Empties the selected cells and leaves the caret in the first. */
function clearCells(
  state: AndesRichTextState,
  ids: readonly string[],
): AndesRichTextState {
  const blocks = state.blocks.map((block) =>
    ids.includes(block.id) ? { ...block, runs: [] } : block,
  );
  const index = blocks.findIndex((block) => block.id === ids[0]);
  return done(blocks, caret(index, 0), state.pending);
}

/**
 * A selection that reaches into a table: the selected text is taken out of each cell and the
 * table keeps its shape; the blocks wholly inside the selection that are not cells go.
 */
function clearAcrossCells(
  state: AndesRichTextState,
  start: AndesRichTextPoint,
  end: AndesRichTextPoint,
): AndesRichTextState {
  const out: AndesRichTextBlock[] = [];
  let caretIndex = start.index;
  state.blocks.forEach((block, i) => {
    if (i < start.index || i > end.index) {
      out.push(block);
      return;
    }
    const edge = i === start.index || i === end.index;
    if (!edge && !isCell(block)) {
      return;
    }
    if (i === start.index) {
      caretIndex = out.length;
    }
    if (!isTextBlock(block)) {
      out.push(block);
      return;
    }
    const from = i === start.index ? start.offset : 0;
    const to = i === end.index ? end.offset : blockLength(block);
    out.push({ ...block, runs: spliceRuns(block.runs, from, to, []) });
  });
  return done(out, caret(caretIndex, start.offset), state.pending);
}

function removeBlock(
  state: AndesRichTextState,
  index: number,
): AndesRichTextState {
  const blocks = state.blocks.filter((_, i) => i !== index);
  if (blocks.length === 0) {
    return done([paragraph()], caret(0, 0));
  }
  if (index > 0) {
    return done(
      blocks,
      caret(index - 1, blockLength(present(blocks[index - 1]))),
    );
  }
  return done(blocks, caret(0, 0));
}

function removeRange(
  state: AndesRichTextState,
  index: number,
  from: number,
  to: number,
): AndesRichTextState {
  const block = present(state.blocks[index]);
  const runs = spliceRuns(block.runs, from, to, []);
  return done(
    replaceAt(state.blocks, index, { ...block, runs }),
    caret(index, from),
  );
}

/** Backspace: a character, a word or back to the line start; at a block start, join or demote. */
export function deleteBackward(
  state: AndesRichTextState,
  unit: AndesRichTextDeleteUnit = 'character',
): AndesRichTextState {
  if (!isCollapsed(state.selection)) {
    return deleteSelection(state);
  }
  const { index, offset } = state.selection.focus;
  const block = present(state.blocks[index]);
  if (!isTextBlock(block)) {
    return removeBlock(state, index);
  }
  if (offset > 0) {
    const text = blockText(block);
    const to =
      unit === 'line'
        ? lineStart(text, offset)
        : unit === 'word'
          ? stepWord(text, offset, -1)
          : stepCharacter(text, offset, -1);
    return removeRange(state, index, to, offset);
  }
  if (isCell(block)) {
    // A cell's start is a wall: Backspace never joins two cells.
    return state;
  }
  if (isCell(state.blocks[index - 1])) {
    // Below a table: an empty line goes and the caret moves into the last cell.
    if (blockLength(block) === 0 && block.type === 'paragraph') {
      const blocks = state.blocks.filter((_, i) => i !== index);
      return done(
        blocks,
        caret(index - 1, blockLength(present(blocks[index - 1]))),
      );
    }
    return state;
  }
  if (block.type === 'list-item' && (block.depth ?? 0) > 0) {
    return done(
      replaceAt(state.blocks, index, {
        ...block,
        depth: (block.depth ?? 0) - 1,
      }),
      caret(index, 0),
    );
  }
  if (block.type !== 'paragraph') {
    return done(
      replaceAt(state.blocks, index, retypeBlock(block, 'paragraph')),
      caret(index, 0),
    );
  }
  if ((block.indent ?? 0) > 0) {
    return done(
      replaceAt(state.blocks, index, {
        ...block,
        indent: (block.indent ?? 0) - 1 || undefined,
      }),
      caret(index, 0),
    );
  }
  if (block.tone) {
    const plain = { ...block };
    delete (plain as { tone?: unknown | undefined }).tone;
    return done(replaceAt(state.blocks, index, plain), caret(index, 0));
  }
  if (index === 0) {
    return state;
  }
  const previous = present(state.blocks[index - 1]);
  if (!sameContainer(previous, block)) {
    // A column's start is a wall: an empty line goes, text stays.
    const column = state.blocks.filter((b) => sameContainer(b, block));
    if (blockLength(block) === 0 && column.length > 1) {
      return removeBlock(state, index);
    }
    return state;
  }
  if (!isTextBlock(previous)) {
    return removeBlock({ ...state, selection: caret(index - 1, 0) }, index - 1);
  }
  const runs =
    previous.type === 'code'
      ? codeRuns([...previous.runs, ...block.runs])
      : normalizeRuns([...previous.runs, ...block.runs]);
  const blocks = state.blocks.filter((_, i) => i !== index);
  blocks[index - 1] = { ...previous, runs };
  return done(blocks, caret(index - 1, blockLength(previous)));
}

function lineStart(text: string, offset: number): number {
  const newline = text.lastIndexOf('\n', offset - 1);
  return newline === -1 ? 0 : offset > newline + 1 ? newline + 1 : newline;
}

function lineEnd(text: string, offset: number): number {
  const newline = text.indexOf('\n', offset);
  return newline === -1
    ? text.length
    : newline > offset
      ? newline
      : newline + 1;
}

/** Delete: a character, a word or up to the line end; at a block end, pull the next one in. */
export function deleteForward(
  state: AndesRichTextState,
  unit: AndesRichTextDeleteUnit = 'character',
): AndesRichTextState {
  if (!isCollapsed(state.selection)) {
    return deleteSelection(state);
  }
  const { index, offset } = state.selection.focus;
  const block = present(state.blocks[index]);
  if (!isTextBlock(block)) {
    return removeBlock(state, index);
  }
  const text = blockText(block);
  if (offset < text.length) {
    const to =
      unit === 'line'
        ? lineEnd(text, offset)
        : unit === 'word'
          ? stepWord(text, offset, 1)
          : stepCharacter(text, offset, 1);
    return removeRange(state, index, offset, to);
  }
  if (index === state.blocks.length - 1) {
    return state;
  }
  const next = present(state.blocks[index + 1]);
  if (isCell(block) || isCell(next) || !sameContainer(block, next)) {
    return state;
  }
  if (!isTextBlock(next)) {
    return done(
      state.blocks.filter((_, i) => i !== index + 1),
      caret(index, offset),
    );
  }
  const runs =
    block.type === 'code'
      ? codeRuns([...block.runs, ...next.runs])
      : normalizeRuns([...block.runs, ...next.runs]);
  const blocks = state.blocks.filter((_, i) => i !== index + 1);
  blocks[index] = { ...block, runs };
  return done(blocks, caret(index, offset));
}

// ---------------------------------------------------------------- inserting

function insertRaw(
  state: AndesRichTextState,
  text: string,
): AndesRichTextState {
  const cleared = deleteSelection(state);
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  if (!isTextBlock(block)) {
    const created = makeBlock('paragraph', [], { region: block.region });
    const blocks = [...cleared.blocks];
    blocks.splice(index + 1, 0, created);
    return insertRaw(done(blocks, caret(index + 1, 0), cleared.pending), text);
  }
  const code = block.type === 'code';
  const marks = code ? [] : (cleared.pending ?? marksAt(block.runs, offset));
  const href = code ? undefined : insertionHref(block.runs, offset);
  const near = runNear(block.runs, offset);
  const style = code
    ? {}
    : withPendingSize(cleared, index, offset, near?.atom ? {} : runStyle(near));
  const clean = stripAtomCharacters(text);
  if (clean === '') {
    return cleared;
  }
  const runs = spliceRuns(block.runs, offset, offset, [
    makeRun(clean, marks, href, style),
  ]);
  return done(
    replaceAt(cleared.blocks, index, { ...block, runs }),
    caret(index, offset + clean.length),
  );
}

/** The style typed text takes, with the size chosen at this caret over the text's own. */
export function withPendingSize(
  state: AndesRichTextState,
  index: number,
  offset: number,
  style: AndesRichTextRunStyle,
): AndesRichTextRunStyle {
  const chosen = state.pendingSize;
  return chosen?.index === index && chosen.offset === offset
    ? { ...style, fontSize: chosen.value ?? undefined }
    : style;
}

/** Types text at the caret (replacing the selection), with the marks the caret carries. */
export function insertText(
  state: AndesRichTextState,
  text: string,
): AndesRichTextState {
  if (text === '') {
    return state;
  }
  const normalized = text.replace(/\r\n?/g, '\n');
  if (normalized.includes('\n')) {
    return insertFragment(state, plainTextToBlocks(normalized));
  }
  return insertRaw(state, normalized);
}

/** Shift+Enter: a line break inside the block. */
export function insertLineBreak(state: AndesRichTextState): AndesRichTextState {
  return insertRaw(state, '\n');
}

/**
 * Enter. The size being typed with goes on to the new line: an empty line has no text to take it
 * from, so it is held at the caret until something is typed. A line after a heading starts plain,
 * and inside a cell or a code block Enter only adds a line to the block it is in.
 */
export function splitBlock(state: AndesRichTextState): AndesRichTextState {
  const cleared = deleteSelection(state);
  const next = splitAtCaret(cleared);
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  if (
    !isTextBlock(block) ||
    isCell(block) ||
    block.type === 'code' ||
    (block.type === 'heading' && offset === blockLength(block))
  ) {
    return next;
  }
  const chosen =
    cleared.pendingSize?.index === index &&
    cleared.pendingSize.offset === offset;
  const value = withPendingSize(
    cleared,
    index,
    offset,
    runStyle(runNear(block.runs, offset)),
  ).fontSize;
  const opened = present(next.blocks[next.selection.focus.index]);
  if (chosen || (blockLength(opened) === 0 && value !== undefined)) {
    return {
      ...next,
      pendingSize: { ...next.selection.focus, value: value ?? null },
    };
  }
  return next;
}

function splitAtCaret(cleared: AndesRichTextState): AndesRichTextState {
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  const blocks = [...cleared.blocks];

  if (!isTextBlock(block)) {
    blocks.splice(
      index + 1,
      0,
      makeBlock('paragraph', [], { region: block.region }),
    );
    return done(blocks, caret(index + 1, 0));
  }

  if (isCell(block)) {
    // Enter inside a cell starts a new line in the same cell.
    return insertRaw(cleared, '\n');
  }

  const length = blockLength(block);
  if (block.type === 'code') {
    const text = blockText(block);
    if (offset === length && text.endsWith('\n')) {
      blocks[index] = {
        ...block,
        runs: codeRuns([makeRun(text.slice(0, -1))]),
      };
      blocks.splice(index + 1, 0, paragraph());
      return done(blocks, caret(index + 1, 0));
    }
    return insertRaw(cleared, '\n');
  }

  if (length === 0 && block.type !== 'paragraph') {
    if (block.type === 'list-item' && (block.depth ?? 0) > 0) {
      blocks[index] = { ...block, depth: (block.depth ?? 0) - 1 };
    } else {
      blocks[index] = retypeBlock(block, 'paragraph');
    }
    return done(blocks, caret(index, 0));
  }

  const head = sliceRuns(block.runs, 0, offset);
  const tail = sliceRuns(block.runs, offset);
  const atEnd = offset === length;
  const layout = { ...layoutOf(block), breakBefore: undefined };
  const tailBlock =
    block.type === 'heading' && atEnd
      ? makeBlock('paragraph', tail, { region: block.region })
      : makeBlock(block.type, tail, {
          ...layout,
          level: block.level,
          list: block.list,
          depth: block.depth,
          checked: false,
          language: block.language,
          align: block.align,
        });
  blocks[index] = { ...block, runs: head };
  blocks.splice(index + 1, 0, tailBlock);
  const carried = atEnd ? marksAt(head, offset) : [];
  return done(
    blocks,
    caret(index + 1, 0),
    carried.length > 0 && block.type !== 'heading' ? carried : null,
  );
}

/** Pastes blocks at the caret. */
export function insertFragment(
  state: AndesRichTextState,
  fragment: readonly AndesRichTextBlock[],
): AndesRichTextState {
  if (fragment.length === 0) {
    return state;
  }
  const cleared = deleteSelection(state);
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  const tables = new Map<string, string>();
  const copies = fragment.map((item): AndesRichTextBlock => {
    if (!item.cell) {
      return { ...item, id: andesRichTextBlockId() };
    }
    let table = tables.get(item.cell.table);
    if (table === undefined) {
      table = andesRichTextBlockId();
      tables.set(item.cell.table, table);
    }
    return {
      ...item,
      id: andesRichTextBlockId(),
      cell: { ...item.cell, table },
    };
  });

  if (block.type === 'code') {
    return insertRaw(cleared, copies.map(blockText).join('\n'));
  }

  if (block.region) {
    // Into a column: the pasted blocks join it (a pasted columns row is flattened).
    for (let i = 0; i < copies.length; i++) {
      copies[i] = { ...present(copies[i]), region: block.region };
    }
  }

  if (isCell(block)) {
    // Into a cell: the pasted text, one line per block, stays in the cell.
    const inline: AndesRichTextRun[] = [];
    copies.filter(isTextBlock).forEach((item, i) => {
      if (i > 0) {
        inline.push(makeRun('\n'));
      }
      inline.push(...item.runs);
    });
    const runs = spliceRuns(block.runs, offset, offset, inline);
    return done(
      replaceAt(cleared.blocks, index, { ...block, runs }),
      caret(index, offset + runsLength(inline)),
    );
  }

  const endOf = (item: AndesRichTextBlock) =>
    isTextBlock(item) ? blockLength(item) : 0;

  if (!isTextBlock(block)) {
    const blocks = [...cleared.blocks];
    blocks.splice(index + 1, 0, ...copies);
    const lastIndex = index + copies.length;
    return done(
      blocks,
      caret(lastIndex, endOf(present(copies[copies.length - 1]))),
    );
  }

  if (blockLength(block) === 0) {
    const blocks = [...cleared.blocks];
    blocks.splice(index, 1, ...copies);
    const lastIndex = index + copies.length - 1;
    return done(
      blocks,
      caret(lastIndex, endOf(present(copies[copies.length - 1]))),
    );
  }

  if (
    copies.length === 1 &&
    isTextBlock(present(copies[0])) &&
    !isCell(copies[0])
  ) {
    const inline =
      present(copies[0]).type === 'code'
        ? [makeRun(blockText(present(copies[0])))]
        : present(copies[0]).runs;
    const runs = spliceRuns(block.runs, offset, offset, inline);
    return done(
      replaceAt(cleared.blocks, index, { ...block, runs }),
      caret(index, offset + runsLength(inline)),
    );
  }

  // Several blocks (or one that is not text) into a block that has text: the first block's
  // text joins the head, the last block's text joins the tail, the ones between stay whole.
  const head = sliceRuns(block.runs, 0, offset);
  const tail = sliceRuns(block.runs, offset);
  const first = present(copies[0]);
  const out: AndesRichTextBlock[] = [];
  let rest: AndesRichTextBlock[];
  if (isTextBlock(first) && !isCell(first)) {
    out.push({ ...block, runs: normalizeRuns([...head, ...first.runs]) });
    rest = copies.slice(1);
  } else {
    out.push({ ...block, runs: head });
    rest = copies;
  }
  const lastItem = rest[rest.length - 1];
  let caretIndex: number;
  let caretOffset: number;
  if (lastItem && isTextBlock(lastItem) && !isCell(lastItem)) {
    out.push(...rest.slice(0, -1));
    out.push({ ...lastItem, runs: normalizeRuns([...lastItem.runs, ...tail]) });
    caretIndex = out.length - 1;
    caretOffset = blockLength(lastItem);
  } else if (lastItem) {
    out.push(...rest);
    out.push({ ...block, id: andesRichTextBlockId(), runs: tail });
    caretIndex = out.length - 1;
    caretOffset = 0;
  } else {
    out[0] = {
      ...present(out[0]),
      runs: normalizeRuns([...present(out[0]).runs, ...tail]),
    };
    caretIndex = 0;
    caretOffset = offset + blockLength(first);
  }
  const blocks = [...cleared.blocks];
  blocks.splice(index, 1, ...out);
  return done(blocks, caret(index + caretIndex, caretOffset));
}

// ---------------------------------------------------------------- marks

function applyMarkToRuns(
  runs: readonly AndesRichTextRun[],
  from: number,
  to: number,
  mark: AndesRichTextMark,
  on: boolean,
): AndesRichTextRun[] {
  return mapRuns(runs, from, to, (run) => ({
    ...run,
    marks: normalizeMarks(
      on
        ? [...run.marks, mark]
        : run.marks.filter((existing) => existing !== mark),
    ),
  }));
}

/** Adds or removes a mark over the selection; with a bare caret it sets what typing will carry. */
export function toggleMark(
  state: AndesRichTextState,
  mark: AndesRichTextMark,
): AndesRichTextState {
  if (isCollapsed(state.selection)) {
    const block = present(state.blocks[state.selection.focus.index]);
    if (block.type === 'code' || !isTextBlock(block)) {
      return state;
    }
    const current = activeMarks(state);
    return {
      ...state,
      pending: normalizeMarks(
        current.includes(mark)
          ? current.filter((existing) => existing !== mark)
          : [...current, mark],
      ),
    };
  }
  const on = !isMarkActive(state, mark);
  return setMark(state, mark, on);
}

/** Puts a mark on or takes it off over the selection (the caret case is `toggleMark`). */
export function setMark(
  state: AndesRichTextState,
  mark: AndesRichTextMark,
  on: boolean,
): AndesRichTextState {
  const blocks = [...state.blocks];
  for (const { index, from, to } of selectedSpans(state)) {
    const block = present(blocks[index]);
    if (block.type === 'code' || !isTextBlock(block)) {
      continue;
    }
    blocks[index] = {
      ...block,
      runs: applyMarkToRuns(block.runs, from, to, mark, on),
    };
  }
  return { ...state, blocks, pending: null };
}

/** Removes every mark and link from the selection (and clears what typing would carry). */
export function clearFormatting(state: AndesRichTextState): AndesRichTextState {
  if (isCollapsed(state.selection)) {
    return { ...state, pending: [] };
  }
  const blocks = [...state.blocks];
  for (const { index, from, to } of selectedSpans(state)) {
    const block = present(blocks[index]);
    if (!isTextBlock(block)) {
      continue;
    }
    blocks[index] = {
      ...block,
      runs: mapRuns(block.runs, from, to, (run) =>
        run.atom ? makeAtomRun(run.atom) : makeRun(run.text),
      ),
    };
  }
  return { ...state, blocks, pending: null };
}

// ---------------------------------------------------------------- links

/**
 * Links the selection to `url`; with a bare caret inside a link it retargets that link, and
 * elsewhere it inserts the URL (or `text`) as a link. An unsafe URL changes nothing.
 */
export function setLink(
  state: AndesRichTextState,
  url: string,
  text?: string,
): AndesRichTextState {
  const href = andesRichTextSanitizeUrl(url);
  if (href === null) {
    return state;
  }
  if (isCollapsed(state.selection)) {
    const { index, offset } = state.selection.focus;
    const block = present(state.blocks[index]);
    if (block.type === 'code' || !isTextBlock(block)) {
      return state;
    }
    const existing = linkAt(block.runs, offset);
    if (existing) {
      const runs = mapRuns(block.runs, existing.from, existing.to, (run) => ({
        ...run,
        href,
      }));
      return done(
        replaceAt(state.blocks, index, { ...block, runs }),
        state.selection,
      );
    }
    const label = text && text !== '' ? text : href;
    const marks = state.pending ?? marksAt(block.runs, offset);
    const runs = spliceRuns(block.runs, offset, offset, [
      makeRun(label, marks, href),
    ]);
    return done(
      replaceAt(state.blocks, index, { ...block, runs }),
      caret(index, offset + label.length),
    );
  }
  const { start, end } = orderedSelection(state.selection);
  const blocks = [...state.blocks];
  for (let i = start.index; i <= end.index; i++) {
    const block = present(blocks[i]);
    if (block.type === 'code' || !isTextBlock(block)) {
      continue;
    }
    const from = i === start.index ? start.offset : 0;
    const to = i === end.index ? end.offset : blockLength(block);
    blocks[i] = {
      ...block,
      runs: mapRuns(block.runs, from, to, (run) => ({ ...run, href })),
    };
  }
  return done(blocks, state.selection);
}

/** Unlinks the selection, or the whole link the caret is in. */
export function removeLink(state: AndesRichTextState): AndesRichTextState {
  const strip = (run: AndesRichTextRun): AndesRichTextRun =>
    run.atom
      ? makeAtomRun(run.atom, run.marks, undefined, runStyle(run))
      : makeRun(run.text, run.marks, undefined, runStyle(run));
  if (isCollapsed(state.selection)) {
    const { index, offset } = state.selection.focus;
    const block = present(state.blocks[index]);
    if (!isTextBlock(block)) {
      return state;
    }
    const existing = linkAt(block.runs, offset);
    if (!existing) {
      return state;
    }
    const runs = mapRuns(block.runs, existing.from, existing.to, strip);
    return done(
      replaceAt(state.blocks, index, { ...block, runs }),
      state.selection,
    );
  }
  const { start, end } = orderedSelection(state.selection);
  const blocks = [...state.blocks];
  for (let i = start.index; i <= end.index; i++) {
    const block = present(blocks[i]);
    if (!isTextBlock(block)) {
      continue;
    }
    const from = i === start.index ? start.offset : 0;
    const to = i === end.index ? end.offset : blockLength(block);
    blocks[i] = { ...block, runs: mapRuns(block.runs, from, to, strip) };
  }
  return done(blocks, state.selection);
}

// ---------------------------------------------------------------- blocks

function retypeToKey(
  block: AndesRichTextBlock,
  key: AndesRichTextBlockKey,
): AndesRichTextBlock {
  switch (key) {
    case 'paragraph':
      return retypeBlock(block, 'paragraph');
    case 'h1':
    case 'h2':
    case 'h3':
      return retypeBlock(block, 'heading', {
        level: Number(key[1]) as AndesRichTextHeadingLevel,
      });
    case 'quote':
      return retypeBlock(block, 'quote');
    case 'bullet':
    case 'ordered':
    case 'task':
      return retypeBlock(block, 'list-item', {
        list: key,
        depth: block.type === 'list-item' ? block.depth : 0,
        checked: block.checked,
      });
    case 'code':
      return retypeBlock(block, 'code', { language: block.language });
    case 'divider':
      return block;
  }
}

/** Makes every selected block this kind. Several blocks made code become one code block. */
export function setBlockKind(
  state: AndesRichTextState,
  key: AndesRichTextBlockKey,
): AndesRichTextState {
  if (key === 'divider') {
    return insertDivider(state);
  }
  const [from, to] = touchedRange(state);
  const blocks = [...state.blocks];
  if (key === 'code' && blocks.slice(from, to + 1).some((b) => isCell(b))) {
    return state;
  }
  if (key === 'code' && to > from) {
    const lines = blocks.slice(from, to + 1).filter(isTextBlock);
    const prefix: number[] = [];
    let total = 0;
    for (const line of lines) {
      prefix.push(total);
      total += blockLength(line) + 1;
    }
    const merged = makeBlock('code', [
      makeRun(lines.map(blockText).join('\n')),
    ]);
    blocks.splice(from, to - from + 1, merged);
    const remap = (p: AndesRichTextPoint): AndesRichTextPoint => {
      const clampedIndex = Math.max(from, Math.min(p.index, to)) - from;
      return point(from, (prefix[clampedIndex] ?? 0) + p.offset);
    };
    return done(blocks, {
      anchor: remap(state.selection.anchor),
      focus: remap(state.selection.focus),
    });
  }
  for (let i = from; i <= to; i++) {
    if (isTextBlock(present(blocks[i])) && !isCell(blocks[i])) {
      blocks[i] = retypeToKey(present(blocks[i]), key);
    }
  }
  return done(blocks, state.selection, state.pending);
}

/** The block menu's toggle: back to a paragraph when every selected block already is `key`. */
export function toggleBlockKind(
  state: AndesRichTextState,
  key: AndesRichTextBlockKey,
): AndesRichTextState {
  const [from, to] = touchedRange(state);
  const texts = state.blocks.slice(from, to + 1).filter(isTextBlock);
  const all =
    texts.length > 0 && texts.every((block) => blockKeyOf(block) === key);
  return setBlockKind(state, all ? 'paragraph' : key);
}

/** Whether every selected block is this kind. */
export function isBlockKindActive(
  state: AndesRichTextState,
  key: AndesRichTextBlockKey,
): boolean {
  const [from, to] = touchedRange(state);
  const texts = state.blocks.slice(from, to + 1).filter(isTextBlock);
  return texts.length > 0 && texts.every((block) => blockKeyOf(block) === key);
}

/** Puts a divider after the block the caret is in (replacing it when it is an empty paragraph). */
export function insertDivider(state: AndesRichTextState): AndesRichTextState {
  if (isCell(state.blocks[state.selection.focus.index])) {
    return state;
  }
  const cleared = deleteSelection(state);
  const { index, offset } = cleared.selection.focus;
  const block = present(cleared.blocks[index]);
  const blocks = [...cleared.blocks];
  const divider = makeBlock('divider');
  if (!isTextBlock(block)) {
    blocks.splice(index + 1, 0, makeBlock('divider'), paragraph());
    return done(blocks, caret(index + 2, 0));
  }
  if (blockLength(block) === 0 && block.type === 'paragraph') {
    blocks.splice(index, 1, divider);
    if (
      blocks[index + 1] === undefined ||
      !isTextBlock(present(blocks[index + 1]))
    ) {
      blocks.splice(index + 1, 0, paragraph());
    }
    return done(blocks, caret(index + 1, 0));
  }
  if (offset >= blockLength(block)) {
    blocks.splice(index + 1, 0, divider);
    if (
      blocks[index + 2] === undefined ||
      !isTextBlock(present(blocks[index + 2]))
    ) {
      blocks.splice(index + 2, 0, paragraph());
    }
    return done(blocks, caret(index + 2, 0));
  }
  const head = sliceRuns(block.runs, 0, offset);
  const tail = sliceRuns(block.runs, offset);
  blocks[index] = { ...block, runs: head };
  blocks.splice(
    index + 1,
    0,
    divider,
    makeBlock(block.type === 'heading' ? 'paragraph' : block.type, tail, {
      level: block.level,
      list: block.list,
      depth: block.depth,
      language: block.language,
    }),
  );
  return done(blocks, caret(index + 2, 0));
}

/** Sets a task item's checkbox (flips it when `checked` is left out). */
export function setChecked(
  state: AndesRichTextState,
  index: number,
  checked?: boolean,
): AndesRichTextState {
  const block = state.blocks[index];
  if (!block || block.type !== 'list-item' || block.list !== 'task') {
    return state;
  }
  return {
    ...state,
    blocks: replaceAt(state.blocks, index, {
      ...block,
      checked: checked ?? !block.checked,
    }),
  };
}

function subtreeEnd(
  blocks: readonly AndesRichTextBlock[],
  index: number,
): number {
  const depth = present(blocks[index]).depth ?? 0;
  let end = index;
  while (
    end + 1 < blocks.length &&
    present(blocks[end + 1]).type === 'list-item' &&
    (present(blocks[end + 1]).depth ?? 0) > depth
  ) {
    end += 1;
  }
  return end;
}

/** Whether Tab can indent here: the caret is in a list item. */
export function canIndent(state: AndesRichTextState): boolean {
  const [from, to] = touchedRange(state);
  return state.blocks.slice(from, to + 1).some((b) => b.type === 'list-item');
}

function shiftDepth(
  state: AndesRichTextState,
  delta: 1 | -1,
): AndesRichTextState {
  const [from, to] = touchedRange(state);
  const moving = new Set<number>();
  let first = -1;
  for (let i = from; i <= to; i++) {
    if (present(state.blocks[i]).type !== 'list-item' || moving.has(i)) {
      continue;
    }
    first = first === -1 ? i : first;
    for (let j = i; j <= subtreeEnd(state.blocks, i); j++) {
      moving.add(j);
    }
  }
  if (first === -1) {
    return state;
  }
  if (delta === 1) {
    // The first item may go one level below the item above it; its sub-items follow it.
    const above = state.blocks[first - 1];
    const limit = above?.type === 'list-item' ? (above.depth ?? 0) + 1 : 0;
    if ((present(state.blocks[first]).depth ?? 0) + 1 > limit) {
      return state;
    }
    for (const i of moving) {
      if (
        (present(state.blocks[i]).depth ?? 0) + 1 >
        ANDES_RICH_TEXT_MAX_LIST_DEPTH - 1
      ) {
        return state;
      }
    }
  }
  const blocks = state.blocks.map((block, i) =>
    moving.has(i)
      ? { ...block, depth: Math.max((block.depth ?? 0) + delta, 0) }
      : block,
  );
  return done(blocks, state.selection, state.pending);
}

/** Nests the selected list items one level deeper (with their sub-items). */
export function indentList(state: AndesRichTextState): AndesRichTextState {
  return shiftDepth(state, 1);
}

/** Moves the selected list items one level up. */
export function outdentList(state: AndesRichTextState): AndesRichTextState {
  return shiftDepth(state, -1);
}

export function selectAll(state: AndesRichTextState): AndesRichTextState {
  const last = state.blocks.length - 1;
  return {
    ...state,
    selection: {
      anchor: point(0, 0),
      focus: point(last, blockLength(present(state.blocks[last]))),
    },
    pending: null,
  };
}

/** Replaces the whole document, keeping the caret at the end. */
export function setBlocks(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextState {
  const list = blocks.length > 0 ? blocks : [paragraph()];
  const last = list.length - 1;
  return done(list, caret(last, blockLength(present(list[last]))));
}
