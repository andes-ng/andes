import { present } from './present'; /**
 * The document model of the rich text editor: plain data and pure functions, no DOM.
 *
 * A document is a flat list of blocks. A block has a type (paragraph, heading, quote, list
 * item, code, divider) and its text as runs: a run is a stretch of text that shares the same
 * marks (bold, italic, underline, strike, code) and link. List nesting is a `depth` on a list
 * item, not a tree, which keeps every edit a local change to a few blocks and every position a
 * `{ index, offset }` pair. Everything in this file and in `rich-text-commands.ts` can be tested
 * without a browser.
 */

export type AndesRichTextMark =
  'bold' | 'italic' | 'underline' | 'strike' | 'code';

/** The marks in the order they are nested when written out. */
export const ANDES_RICH_TEXT_MARKS: readonly AndesRichTextMark[] = [
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
];

export type AndesRichTextBlockType =
  | 'paragraph'
  | 'heading'
  | 'quote'
  | 'list-item'
  | 'code'
  | 'divider'
  | 'image'
  | 'table-cell'
  | 'template'
  | 'button'
  | 'spacer'
  | 'page-break'
  | 'social'
  | 'signature'
  | 'toc';
export type AndesRichTextListKind = 'bullet' | 'ordered' | 'task';
export type AndesRichTextHeadingLevel = 1 | 2 | 3;

/** The deepest a list item may be nested (0 is the top level). */
export const ANDES_RICH_TEXT_MAX_LIST_DEPTH = 5;

/**
 * The character an inline object (a variable chip) stands on in a run's text: one position, so
 * offsets, deleting and selecting treat the object as a single character.
 */
export const ANDES_RICH_TEXT_ATOM = '\uFFFC';

/** A merge field: `{{ path | filters ?? 'fallback' }}` in the written template. */
export interface AndesRichTextVariableAtom {
  readonly kind: 'variable';
  /** A dot path with optional indexes: `user.name`, `items[0].price`. */
  readonly path: string;
  /** The formatter chain as written after the first `|`, e.g. `currency:'USD' | upper`. */
  readonly filters?: string | undefined;
  /** What the merged document shows when the value is missing. */
  readonly fallback?: string | undefined;
}

export type AndesRichTextAtom = AndesRichTextVariableAtom;

/** A stretch of text sharing one format. */
export interface AndesRichTextRun {
  readonly text: string;
  /** Sorted in `ANDES_RICH_TEXT_MARKS` order, without repeats. */
  readonly marks: readonly AndesRichTextMark[];
  /** A safe link target (see `andesRichTextSanitizeUrl`). */
  readonly href?: string | undefined;
  /** Text colour, a `#rrggbb` value. */
  readonly color?: string | undefined;
  /** Highlight (background) colour, a `#rrggbb` value. */
  readonly highlight?: string | undefined;
  /** Text size in pixels; the surrounding text's size when left out. */
  readonly fontSize?: number | undefined;
  /** An inline object; the run's text is then exactly `ANDES_RICH_TEXT_ATOM`. */
  readonly atom?: AndesRichTextAtom | undefined;
}

export type AndesRichTextAlign = 'left' | 'center' | 'right' | 'justify';
export type AndesRichTextImageAlign =
  'left' | 'center' | 'right' | 'full' | 'float-left' | 'float-right';

export interface AndesRichTextImage {
  /** An `http(s)` address, a root path, a `data:image/...` URL or a `{{ variable }}`. */
  readonly src: string;
  readonly alt: string;
  /** Width in CSS pixels; the natural width (up to the column) when left out. */
  readonly width?: number | undefined;
  readonly align?: AndesRichTextImageAlign | undefined;
  readonly caption?: string | undefined;
  /** Where a click on the image goes. */
  readonly href?: string | undefined;
}

export interface AndesRichTextCell {
  /** The id shared by every cell of one table. */
  readonly table: string;
  readonly row: number;
  readonly col: number;
  /** A header cell (`th`). The first row is the header row when all its cells are headers. */
  readonly header?: boolean | undefined;
  /** The loop a row repeats for, `items as item`; held by every cell of that row. */
  readonly each?: string | undefined;
  /** The column's width in percent, held by the cells of the first row. */
  readonly width?: number | undefined;
  /** The columns a merged cell covers; one when left out. */
  readonly colspan?: number | undefined;
  /** The rows a merged cell covers; one when left out. */
  readonly rowspan?: number | undefined;
  /** The widths of the columns a merged cell of the first row covers, in percent (0 for none). */
  readonly widths?: readonly number[] | undefined;
}

/** The most rows or columns one cell may cover, whatever a stored or pasted document says. */
export const ANDES_RICH_TEXT_MAX_CELL_SPAN = 50;

export type AndesRichTextTemplateKind = 'if' | 'else' | 'end' | 'each';

/** A logic marker: the start, middle or end of a conditional or a repeated part. */
export interface AndesRichTextTemplateMarker {
  readonly kind: AndesRichTextTemplateKind;
  /** The condition (`if`) or the loop (`each`: `items as item`). */
  readonly expr?: string | undefined;
}

export interface AndesRichTextButton {
  readonly label: string;
  readonly href: string;
  readonly align?: 'left' | 'center' | 'right' | undefined;
  /** Background colour; the brand's button colour when left out. */
  readonly color?: string | undefined;
  readonly textColor?: string | undefined;
}

export interface AndesRichTextSocialLink {
  readonly label: string;
  readonly href: string;
}

/**
 * A columns row: the blocks of one row share its id and say which column they are in, like the
 * cells of a table, so any block (text, image, list, table, variables) can sit in a column.
 * The layout (`cols`, `widths`, `gap`, `valign`) is held by every block of the row.
 */
export interface AndesRichTextRegion {
  readonly id: string;
  readonly col: number;
  readonly cols: number;
  /** Column widths in percent (they are normalised to add up to 100); equal when left out. */
  readonly widths?: readonly number[] | undefined;
  /** Space between the columns in pixels. */
  readonly gap?: number | undefined;
  readonly valign?: 'top' | 'middle' | 'bottom' | undefined;
  /** A thin line around each column. */
  readonly border?: boolean | undefined;
}

/** A signer: a line, the name, role and date (each may hold variables), an optional image. */
export interface AndesRichTextSignature {
  readonly name: string;
  readonly role?: string | undefined;
  readonly date?: string | undefined;
  /** A scanned signature or a stamp. */
  readonly image?: string | undefined;
  readonly line?: 'solid' | 'dashed' | 'none' | undefined;
  readonly align?: 'left' | 'center' | 'right' | undefined;
}

/** The look of a highlighted paragraph (a callout). */
export type AndesRichTextTone =
  'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface AndesRichTextBlock {
  readonly id: string;
  readonly type: AndesRichTextBlockType;
  /** Text alignment of a paragraph, heading or table cell. */
  readonly align?: AndesRichTextAlign | undefined;
  readonly image?: AndesRichTextImage | undefined;
  readonly cell?: AndesRichTextCell | undefined;
  readonly template?: AndesRichTextTemplateMarker | undefined;
  readonly button?: AndesRichTextButton | undefined;
  /** A spacer's height in pixels. */
  readonly height?: number | undefined;
  readonly social?: readonly AndesRichTextSocialLink[] | undefined;
  readonly signature?: AndesRichTextSignature | undefined;
  /** The columns row the block sits in. */
  readonly region?: AndesRichTextRegion | undefined;
  /** Indentation of a paragraph or heading, in steps of 2em (0 to 8). */
  readonly indent?: number | undefined;
  /** A hanging indent: the first line starts one step left of the rest. */
  readonly hanging?: boolean | undefined;
  /** Space before and after the block, in pixels. */
  readonly spaceBefore?: number | undefined;
  readonly spaceAfter?: number | undefined;
  /** Printed on the same page as the block after it. */
  readonly keepNext?: boolean | undefined;
  /** Printed at the top of a new page. */
  readonly breakBefore?: boolean | undefined;
  /** A callout: the paragraph on a soft tinted background. */
  readonly tone?: AndesRichTextTone | undefined;
  /** Heading level. */
  readonly level?: AndesRichTextHeadingLevel | undefined;
  /** List item kind. */
  readonly list?: AndesRichTextListKind | undefined;
  /** List item nesting, from 0. */
  readonly depth?: number | undefined;
  /** Task list item state. */
  readonly checked?: boolean | undefined;
  /** Code block language, as typed after the opening fence. */
  readonly language?: string | undefined;
  readonly runs: readonly AndesRichTextRun[];
}

/** A position: a block (by index) and a character offset in its text. */
export interface AndesRichTextPoint {
  readonly index: number;
  readonly offset: number;
}

export interface AndesRichTextSelection {
  readonly anchor: AndesRichTextPoint;
  readonly focus: AndesRichTextPoint;
}

/** What the commands take and return. */
export interface AndesRichTextState {
  readonly blocks: readonly AndesRichTextBlock[];
  readonly selection: AndesRichTextSelection;
  /**
   * Marks chosen while the caret is collapsed ("bold on, then type"); they apply to the next
   * text typed and are forgotten when the caret moves. `null` means "follow the text".
   */
  readonly pending: readonly AndesRichTextMark[] | null;
  /**
   * A text size chosen at a caret, for the next text typed there (`null` for the default). It
   * counts only while the caret is still at that place.
   */
  readonly pendingSize?:
    (AndesRichTextPoint & { readonly value: number | null }) | undefined;
}

let blockCounter = 0;

export function andesRichTextBlockId(): string {
  blockCounter += 1;
  return `rte-${blockCounter}`;
}

// ---------------------------------------------------------------- marks and runs

export function normalizeMarks(
  marks: readonly AndesRichTextMark[],
): readonly AndesRichTextMark[] {
  return ANDES_RICH_TEXT_MARKS.filter((mark) => marks.includes(mark));
}

export function sameMarks(
  a: readonly AndesRichTextMark[],
  b: readonly AndesRichTextMark[],
): boolean {
  return a.length === b.length && a.every((mark, i) => mark === b[i]);
}

export interface AndesRichTextRunStyle {
  readonly color?: string | undefined;
  readonly highlight?: string | undefined;
  readonly fontSize?: number | undefined;
}

/** The smallest and largest text size, in pixels, a document may hold. */
export const ANDES_RICH_TEXT_MIN_FONT_SIZE = 8;
export const ANDES_RICH_TEXT_MAX_FONT_SIZE = 96;

/** A size in pixels held to the range; `undefined` when it is not a number. */
export function clampFontSize(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return undefined;
  }
  return Math.min(
    ANDES_RICH_TEXT_MAX_FONT_SIZE,
    Math.max(ANDES_RICH_TEXT_MIN_FONT_SIZE, Math.round(value)),
  );
}

export function makeRun(
  text: string,
  marks: readonly AndesRichTextMark[] = [],
  href?: string,
  style: AndesRichTextRunStyle = {},
): AndesRichTextRun {
  const normalized = normalizeMarks(marks);
  const run: { -readonly [K in keyof AndesRichTextRun]: AndesRichTextRun[K] } =
    { text, marks: normalized };
  if (href !== undefined) run.href = href;
  if (style.color) run.color = style.color;
  if (style.highlight) run.highlight = style.highlight;
  const fontSize = clampFontSize(style.fontSize);
  if (fontSize) run.fontSize = fontSize;
  return run;
}

/** An inline object run (a variable chip), carrying marks and a link like any text. */
export function makeAtomRun(
  atom: AndesRichTextAtom,
  marks: readonly AndesRichTextMark[] = [],
  href?: string,
  style: AndesRichTextRunStyle = {},
): AndesRichTextRun {
  const clean: AndesRichTextVariableAtom = {
    kind: 'variable',
    path: atom.path,
    ...(atom.filters ? { filters: atom.filters } : {}),
    ...(atom.fallback !== undefined && atom.fallback !== ''
      ? { fallback: atom.fallback }
      : {}),
  };
  return { ...makeRun(ANDES_RICH_TEXT_ATOM, marks, href, style), atom: clean };
}

/** The text with every object character taken out (typed or pasted text never makes one). */
export function stripAtomCharacters(text: string): string {
  return text.split(ANDES_RICH_TEXT_ATOM).join('');
}

export function sameFormat(a: AndesRichTextRun, b: AndesRichTextRun): boolean {
  return (
    !a.atom &&
    !b.atom &&
    sameMarks(a.marks, b.marks) &&
    a.href === b.href &&
    a.color === b.color &&
    a.highlight === b.highlight &&
    a.fontSize === b.fontSize
  );
}

/** The run's colours, to carry them over to text typed next to it. */
export function runStyle(
  run: AndesRichTextRun | undefined,
): AndesRichTextRunStyle {
  return run
    ? { color: run.color, highlight: run.highlight, fontSize: run.fontSize }
    : {};
}

/** Drops empty runs and joins neighbours that share a format. */
export function normalizeRuns(
  runs: readonly AndesRichTextRun[],
): AndesRichTextRun[] {
  const out: AndesRichTextRun[] = [];
  for (const run of runs) {
    if (run.text === '') {
      continue;
    }
    const last = out[out.length - 1];
    if (last && sameFormat(last, run)) {
      out[out.length - 1] = { ...last, text: last.text + run.text };
    } else {
      out.push(run);
    }
  }
  return out;
}

export function runsLength(runs: readonly AndesRichTextRun[]): number {
  let total = 0;
  for (const run of runs) {
    total += run.text.length;
  }
  return total;
}

export function runsText(runs: readonly AndesRichTextRun[]): string {
  return runs.map((run) => run.text).join('');
}

/** The part of `runs` between two offsets. */
export function sliceRuns(
  runs: readonly AndesRichTextRun[],
  from: number,
  to: number = Number.POSITIVE_INFINITY,
): AndesRichTextRun[] {
  const out: AndesRichTextRun[] = [];
  let position = 0;
  for (const run of runs) {
    const start = position;
    const end = position + run.text.length;
    position = end;
    if (end <= from || start >= to) {
      continue;
    }
    const text = run.text.slice(Math.max(from - start, 0), to - start);
    if (text !== '') {
      out.push({ ...run, text });
    }
  }
  return out;
}

/** Replaces the text between two offsets with `insert`. */
export function spliceRuns(
  runs: readonly AndesRichTextRun[],
  from: number,
  to: number,
  insert: readonly AndesRichTextRun[],
): AndesRichTextRun[] {
  return normalizeRuns([
    ...sliceRuns(runs, 0, from),
    ...insert,
    ...sliceRuns(runs, to),
  ]);
}

/** Changes the runs between two offsets, leaving the rest as it is. */
export function mapRuns(
  runs: readonly AndesRichTextRun[],
  from: number,
  to: number,
  change: (run: AndesRichTextRun) => AndesRichTextRun,
): AndesRichTextRun[] {
  return normalizeRuns([
    ...sliceRuns(runs, 0, from),
    ...sliceRuns(runs, from, to).map(change),
    ...sliceRuns(runs, to),
  ]);
}

/** The run holding the character before `offset`, else the one after it. */
export function runNear(
  runs: readonly AndesRichTextRun[],
  offset: number,
): AndesRichTextRun | undefined {
  return (
    sliceRuns(runs, Math.max(offset - 1, 0), offset)[0] ??
    sliceRuns(runs, offset, offset + 1)[0]
  );
}

/** The marks the next typed character would carry: those of the text just before the caret. */
export function marksAt(
  runs: readonly AndesRichTextRun[],
  offset: number,
): readonly AndesRichTextMark[] {
  return runNear(runs, offset)?.marks ?? [];
}

/**
 * The link text typed at `offset` joins: only inside a link (the characters on both sides share
 * it), never at its edge - typing after a link does not extend it.
 */
export function insertionHref(
  runs: readonly AndesRichTextRun[],
  offset: number,
): string | undefined {
  const before = sliceRuns(runs, Math.max(offset - 1, 0), offset)[0];
  const after = sliceRuns(runs, offset, offset + 1)[0];
  return before?.href !== undefined && before.href === after?.href
    ? before.href
    : undefined;
}

/** The stretches of text that are links, each joining neighbouring runs of one target. */
export function linkSpans(
  runs: readonly AndesRichTextRun[],
): { from: number; to: number; href: string }[] {
  const spans: { from: number; to: number; href: string }[] = [];
  let position = 0;
  for (const run of runs) {
    const from = position;
    position += run.text.length;
    if (run.href === undefined) {
      continue;
    }
    const last = spans[spans.length - 1];
    if (last && last.href === run.href && last.to === from) {
      last.to = position;
    } else {
      spans.push({ from, to: position, href: run.href });
    }
  }
  return spans;
}

/** The link around `offset` (its edges included, the earlier link first). */
export function linkAt(
  runs: readonly AndesRichTextRun[],
  offset: number,
): { from: number; to: number; href: string } | null {
  return (
    linkSpans(runs).find((span) => span.from <= offset && offset <= span.to) ??
    null
  );
}

// ---------------------------------------------------------------- characters

let segmenter: { segment(text: string): Iterable<{ index: number }> } | null =
  null;
let segmenterTried = false;

function graphemeSegmenter() {
  if (!segmenterTried) {
    segmenterTried = true;
    const Segmenter = (
      Intl as unknown as {
        Segmenter?:
          | (new (
              locale?: string,
              options?: { granularity: 'grapheme' },
            ) => { segment(text: string): Iterable<{ index: number }> })
          | undefined;
      }
    ).Segmenter;
    segmenter = Segmenter
      ? new Segmenter(undefined, { granularity: 'grapheme' })
      : null;
  }
  return segmenter;
}

/** The offset one character (a whole emoji or accented letter counts as one) away. */
export function stepCharacter(
  text: string,
  offset: number,
  direction: 1 | -1,
): number {
  if (direction === 1 ? offset >= text.length : offset <= 0) {
    return offset;
  }
  const seg = graphemeSegmenter();
  if (seg) {
    let previous = 0;
    for (const { index } of seg.segment(text)) {
      if (direction === 1) {
        if (index > offset) {
          return index;
        }
      } else if (index >= offset) {
        return previous;
      }
      previous = index;
    }
    return direction === 1 ? text.length : previous;
  }
  const next = offset + direction;
  const code = text.charCodeAt(direction === 1 ? offset : next);
  const isHigh = code >= 0xd800 && code <= 0xdbff;
  const isLow = code >= 0xdc00 && code <= 0xdfff;
  if (direction === 1 && isHigh) {
    return Math.min(next + 1, text.length);
  }
  if (direction === -1 && isLow) {
    return Math.max(next - 1, 0);
  }
  return next;
}

function isWordCharacter(char: string): boolean {
  return /[\p{L}\p{N}_]/u.test(char);
}

/** The offset a word away: skips spaces, then a run of letters or a run of symbols. */
export function stepWord(
  text: string,
  offset: number,
  direction: 1 | -1,
): number {
  let position = offset;
  const at = (i: number) => text[direction === 1 ? i : i - 1];
  const inside = (i: number) => (direction === 1 ? i < text.length : i > 0);
  while (inside(position) && /\s/.test(present(at(position)))) {
    position += direction;
  }
  if (!inside(position)) {
    return position;
  }
  const word = isWordCharacter(present(at(position)));
  while (
    inside(position) &&
    !/\s/.test(present(at(position))) &&
    isWordCharacter(present(at(position))) === word
  ) {
    position += direction;
  }
  return position;
}

// ---------------------------------------------------------------- blocks

export type AndesRichTextBlockExtra = Partial<
  Pick<
    AndesRichTextBlock,
    | 'level'
    | 'list'
    | 'depth'
    | 'checked'
    | 'language'
    | 'id'
    | 'align'
    | 'image'
    | 'cell'
    | 'template'
    | 'button'
    | 'height'
    | 'social'
    | 'signature'
    | 'region'
    | 'indent'
    | 'hanging'
    | 'spaceBefore'
    | 'spaceAfter'
    | 'keepNext'
    | 'breakBefore'
    | 'tone'
  >
>;

/** The paragraph attributes a text block keeps when it is retyped or split. */
export const ANDES_RICH_TEXT_LAYOUT_KEYS = [
  'indent',
  'hanging',
  'spaceBefore',
  'spaceAfter',
  'keepNext',
  'breakBefore',
  'tone',
] as const;

/** The block types that hold no text: objects the caret stands on as a whole. */
export const ANDES_RICH_TEXT_OBJECT_BLOCKS: readonly AndesRichTextBlockType[] =
  [
    'divider',
    'image',
    'template',
    'button',
    'spacer',
    'page-break',
    'social',
    'signature',
    'toc',
  ];

/** Makes a block, with the region and the paragraph attributes it may carry. */
export function makeBlock(
  type: AndesRichTextBlockType,
  runs: readonly AndesRichTextRun[] = [],
  extra: AndesRichTextBlockExtra = {},
): AndesRichTextBlock {
  const block = makeBlockCore(type, runs, extra);
  const more: {
    -readonly [K in keyof AndesRichTextBlock]?: AndesRichTextBlock[K];
  } = {};
  if (extra.region) more.region = extra.region;
  const text = ['paragraph', 'heading', 'quote', 'list-item'].includes(
    block.type,
  );
  if (text || block.type === 'table-cell') {
    if (extra.spaceBefore !== undefined) more.spaceBefore = extra.spaceBefore;
    if (extra.spaceAfter !== undefined) more.spaceAfter = extra.spaceAfter;
  }
  if (text) {
    const indent = Math.max(0, Math.min(Math.trunc(extra.indent ?? 0), 8));
    if (indent > 0 && block.type !== 'list-item') more.indent = indent;
    if (extra.hanging && block.type !== 'list-item') more.hanging = true;
    if (extra.keepNext) more.keepNext = true;
    if (extra.breakBefore) more.breakBefore = true;
    if (extra.tone && block.type === 'paragraph') more.tone = extra.tone;
  }
  return Object.keys(more).length > 0 ? { ...block, ...more } : block;
}

/** The region and paragraph attributes of a block, to pass to `makeBlock`. */
export function layoutOf(block: AndesRichTextBlock): AndesRichTextBlockExtra {
  const out: Record<string, unknown> = {};
  if (block.region) out['region'] = block.region;
  for (const key of ANDES_RICH_TEXT_LAYOUT_KEYS) {
    if (block[key] !== undefined) {
      out[key] = block[key];
    }
  }
  return out as AndesRichTextBlockExtra;
}

function makeBlockCore(
  type: AndesRichTextBlockType,
  runs: readonly AndesRichTextRun[] = [],
  extra: AndesRichTextBlockExtra = {},
): AndesRichTextBlock {
  const id = extra.id ?? andesRichTextBlockId();
  const normalized = normalizeRuns(runs);
  const align =
    extra.align && extra.align !== 'left' ? { align: extra.align } : {};
  switch (type) {
    case 'paragraph':
      return { id, type, ...align, runs: normalized };
    case 'heading':
      return { id, type, level: extra.level ?? 1, ...align, runs: normalized };
    case 'table-cell':
      return extra.cell
        ? { id, type, cell: extra.cell, ...align, runs: normalized }
        : { id, type: 'paragraph', ...align, runs: normalized };
    case 'image':
      return { id, type, image: extra.image ?? { src: '', alt: '' }, runs: [] };
    case 'template':
      return {
        id,
        type,
        template: extra.template ?? { kind: 'end' },
        runs: [],
      };
    case 'button':
      return {
        id,
        type,
        button: extra.button ?? { label: '', href: '' },
        runs: [],
      };
    case 'spacer':
      return { id, type, height: extra.height ?? 24, runs: [] };
    case 'social':
      return { id, type, social: extra.social ?? [], ...align, runs: [] };
    case 'page-break':
    case 'toc':
      return { id, type, runs: [] };
    case 'signature':
      return {
        id,
        type,
        signature: extra.signature ?? { name: '' },
        runs: [],
      };
    case 'list-item': {
      const list = extra.list ?? 'bullet';
      const depth = clampDepth(extra.depth ?? 0);
      return list === 'task'
        ? { id, type, list, depth, checked: !!extra.checked, runs: normalized }
        : { id, type, list, depth, runs: normalized };
    }
    case 'code':
      return extra.language
        ? { id, type, language: extra.language, runs: codeRuns(normalized) }
        : { id, type, runs: codeRuns(normalized) };
    case 'divider':
      return { id, type, runs: [] };
    default:
      return { id, type, runs: normalized };
  }
}

export function paragraph(text = ''): AndesRichTextBlock {
  return makeBlock('paragraph', text === '' ? [] : [makeRun(text)]);
}

export function clampDepth(depth: number): number {
  return Math.max(
    0,
    Math.min(Math.trunc(depth) || 0, ANDES_RICH_TEXT_MAX_LIST_DEPTH - 1),
  );
}

/** Code is plain text: a single run with no marks and no link. */
export function codeRuns(
  runs: readonly AndesRichTextRun[],
): AndesRichTextRun[] {
  const text = runsTemplateText(runs);
  return text === '' ? [] : [makeRun(text)];
}

export function blockLength(block: AndesRichTextBlock): number {
  return runsLength(block.runs);
}

export function blockText(block: AndesRichTextBlock): string {
  return runsText(block.runs);
}

/** A block that holds text (everything except the object blocks: divider, image...). */
export function isTextBlock(block: AndesRichTextBlock): boolean {
  return !ANDES_RICH_TEXT_OBJECT_BLOCKS.includes(block.type);
}

/** A table cell: text that stays inside its cell (Enter, Backspace and joins stop at its edge). */
export function isCell(block: AndesRichTextBlock | undefined): boolean {
  return block?.type === 'table-cell';
}

/** Gives a block another type, keeping its text (and its id, so the view is reused). */
export function retypeBlock(
  block: AndesRichTextBlock,
  type: AndesRichTextBlockType,
  extra: Parameters<typeof makeBlock>[2] = {},
): AndesRichTextBlock {
  return makeBlock(type, block.runs, {
    align: block.align,
    ...layoutOf(block),
    ...extra,
    id: block.id,
  });
}

/** Whether two blocks are in the same container: both outside columns, or in one column. */
export function sameContainer(
  a: AndesRichTextBlock | undefined,
  b: AndesRichTextBlock | undefined,
): boolean {
  return (
    (a?.region?.id ?? '') === (b?.region?.id ?? '') &&
    (a?.region?.col ?? 0) === (b?.region?.col ?? 0)
  );
}

/**
 * Keeps every columns row whole: its blocks next to each other, column by column, each column
 * with at least one block, and one layout shared by all of them. A block made between two
 * blocks of one row (by an edit that did not carry the region) joins the column before it.
 */
export function normalizeRegions(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextBlock[] {
  if (!blocks.some((block) => block.region)) {
    return [...blocks];
  }
  const adopted = blocks.map((block, i) => {
    if (block.region) return block;
    const before = blocks[i - 1]?.region;
    let j = i + 1;
    while (j < blocks.length && !present(blocks[j]).region) j += 1;
    const after = blocks[j]?.region;
    return before && after && before.id === after.id
      ? { ...block, region: before }
      : block;
  });
  const out: AndesRichTextBlock[] = [];
  let i = 0;
  while (i < adopted.length) {
    const block = present(adopted[i]);
    if (!block.region) {
      out.push(block);
      i += 1;
      continue;
    }
    const id = block.region.id;
    const group: AndesRichTextBlock[] = [];
    while (i < adopted.length && present(adopted[i]).region?.id === id) {
      group.push(present(adopted[i]));
      i += 1;
    }
    const first = present(group[0]).region as AndesRichTextRegion;
    const cols = Math.max(1, Math.min(Math.trunc(first.cols) || 1, 4));
    const widths = normalizeWidths(first.widths, cols);
    const shared: AndesRichTextRegion = {
      id,
      col: 0,
      cols,
      ...(widths ? { widths } : {}),
      ...(first.gap !== undefined
        ? { gap: Math.max(0, Math.min(first.gap, 96)) }
        : {}),
      ...(first.valign && first.valign !== 'top'
        ? { valign: first.valign }
        : {}),
      ...(first.border ? { border: true } : {}),
    };
    for (let c = 0; c < cols; c++) {
      const column = group.filter(
        (item) => Math.max(0, Math.min(item.region?.col ?? 0, cols - 1)) === c,
      );
      const region = { ...shared, col: c };
      if (column.length === 0) {
        out.push(makeBlock('paragraph', [], { region }));
      } else {
        out.push(...column.map((item) => ({ ...item, region })));
      }
    }
  }
  return out;
}

/** Column widths in percent adding up to 100, or `undefined` for equal columns. */
export function normalizeWidths(
  widths: readonly number[] | undefined,
  cols: number,
): number[] | undefined {
  if (!widths || widths.length !== cols) return undefined;
  const clean = widths.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const total = clean.reduce((sum, w) => sum + w, 0);
  if (total <= 0) return undefined;
  const out = clean.map((w) => Math.round((w / total) * 1000) / 10);
  return out.every((w) => Math.abs(w - 100 / cols) < 0.2) ? undefined : out;
}

/**
 * Keeps list nesting valid: a list item is at most one level deeper than the list item before
 * it, and the first one of a list is at the top.
 */
export function fixListDepths(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextBlock[] {
  let previous = -1;
  return blocks.map((block) => {
    if (block.type !== 'list-item') {
      previous = -1;
      return block;
    }
    const depth = Math.min(block.depth ?? 0, previous + 1);
    previous = depth;
    return depth === (block.depth ?? 0) ? block : { ...block, depth };
  });
}

// ---------------------------------------------------------------- selection and state

export function point(index: number, offset: number): AndesRichTextPoint {
  return { index, offset };
}

export function caret(index: number, offset: number): AndesRichTextSelection {
  const p = point(index, offset);
  return { anchor: p, focus: p };
}

export function isCollapsed(selection: AndesRichTextSelection): boolean {
  return (
    selection.anchor.index === selection.focus.index &&
    selection.anchor.offset === selection.focus.offset
  );
}

export function comparePoints(
  a: AndesRichTextPoint,
  b: AndesRichTextPoint,
): number {
  return a.index !== b.index ? a.index - b.index : a.offset - b.offset;
}

/** The selection's two ends, the earlier one first. */
export function orderedSelection(selection: AndesRichTextSelection): {
  start: AndesRichTextPoint;
  end: AndesRichTextPoint;
} {
  return comparePoints(selection.anchor, selection.focus) <= 0
    ? { start: selection.anchor, end: selection.focus }
    : { start: selection.focus, end: selection.anchor };
}

export function clampSelection(
  blocks: readonly AndesRichTextBlock[],
  selection: AndesRichTextSelection,
): AndesRichTextSelection {
  const fit = (p: AndesRichTextPoint): AndesRichTextPoint => {
    const index = Math.max(0, Math.min(p.index, blocks.length - 1));
    const length = blockLength(present(blocks[index]));
    return point(index, Math.max(0, Math.min(p.offset, length)));
  };
  return { anchor: fit(selection.anchor), focus: fit(selection.focus) };
}

export function createState(
  blocks: readonly AndesRichTextBlock[] = [],
  selection?: AndesRichTextSelection,
): AndesRichTextState {
  const list = blocks.length > 0 ? blocks : [paragraph()];
  return {
    blocks: list,
    selection: clampSelection(list, selection ?? caret(0, 0)),
    pending: null,
  };
}

export function endOfDocument(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextSelection {
  const index = blocks.length - 1;
  return caret(index, blockLength(present(blocks[index])));
}

/** The plain text of the document, one line per block. */
export function plainText(blocks: readonly AndesRichTextBlock[]): string {
  return blocks.map(blockText).join('\n');
}

/** A variable as the template token it is written as: `{{ path | filters ?? 'fallback' }}`. */
export function atomToken(atom: AndesRichTextAtom): string {
  let inner = atom.path;
  if (atom.filters) {
    inner += ` | ${atom.filters}`;
  }
  if (atom.fallback !== undefined && atom.fallback !== '') {
    inner += ` ?? ${quoteTemplateString(atom.fallback)}`;
  }
  return `{{ ${inner} }}`;
}

/** A string literal for a template expression, in single quotes. */
export function quoteTemplateString(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** A run's text with each object written as its token. */
export function runsTemplateText(runs: readonly AndesRichTextRun[]): string {
  return runs
    .map((run) => (run.atom ? atomToken(run.atom) : run.text))
    .join('');
}

/** An untouched document: one empty paragraph. */
export function isDocumentEmpty(
  blocks: readonly AndesRichTextBlock[],
): boolean {
  return (
    blocks.length === 0 ||
    (blocks.length === 1 &&
      present(blocks[0]).type === 'paragraph' &&
      blockLength(present(blocks[0])) === 0)
  );
}

/** The plain text for a block range, for the clipboard. */
export function plainTextOfSelection(state: AndesRichTextState): string {
  const { start, end } = orderedSelection(state.selection);
  const lines: string[] = [];
  for (let i = start.index; i <= end.index; i++) {
    const block = present(state.blocks[i]);
    lines.push(
      runsText(
        sliceRuns(
          block.runs,
          i === start.index ? start.offset : 0,
          i === end.index ? end.offset : Number.POSITIVE_INFINITY,
        ),
      ),
    );
  }
  return lines.join('\n');
}

/** The blocks a selection covers, cut at its ends, for the clipboard. */
export function sliceBlocks(state: AndesRichTextState): AndesRichTextBlock[] {
  const { start, end } = orderedSelection(state.selection);
  const out: AndesRichTextBlock[] = [];
  for (let i = start.index; i <= end.index; i++) {
    const block = present(state.blocks[i]);
    const runs = sliceRuns(
      block.runs,
      i === start.index ? start.offset : 0,
      i === end.index ? end.offset : Number.POSITIVE_INFINITY,
    );
    out.push({ ...block, id: andesRichTextBlockId(), runs });
  }
  return out;
}

/** Plain text split into one paragraph per line. */
export function plainTextToBlocks(text: string): AndesRichTextBlock[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => paragraph(line));
}

// ---------------------------------------------------------------- policy

/** What an editor allows; the document is cut down to it on paste and on load. */
export interface AndesRichTextPolicy {
  readonly marks: readonly AndesRichTextMark[];
  readonly headingLevels: readonly AndesRichTextHeadingLevel[];
  readonly quote: boolean;
  readonly bullet: boolean;
  readonly ordered: boolean;
  readonly task: boolean;
  readonly code: boolean;
  readonly divider: boolean;
  readonly links: boolean;
  readonly images?: boolean | undefined;
  readonly tables?: boolean | undefined;
  readonly variables?: boolean | undefined;
  /** Buttons, spacers, social links and page breaks. */
  readonly layout?: boolean | undefined;
  readonly colors?: boolean | undefined;
  readonly fontSize?: boolean | undefined;
  readonly align?: boolean | undefined;
}

export const ANDES_RICH_TEXT_FULL_POLICY: AndesRichTextPolicy = {
  marks: ANDES_RICH_TEXT_MARKS,
  headingLevels: [1, 2, 3],
  quote: true,
  bullet: true,
  ordered: true,
  task: true,
  code: true,
  divider: true,
  links: true,
  images: true,
  tables: true,
  variables: true,
  layout: true,
  colors: true,
  fontSize: true,
  align: true,
};

/** Turns what the policy forbids into the nearest thing it allows (usually a paragraph). */
export function applyPolicy(
  blocks: readonly AndesRichTextBlock[],
  policy: AndesRichTextPolicy,
): AndesRichTextBlock[] {
  const out: AndesRichTextBlock[] = [];
  for (const source of blocks) {
    const block =
      policy.align === false && source.align
        ? { ...source, align: undefined }
        : source;
    const cleaned: AndesRichTextRun[] = [];
    for (const run of block.runs) {
      if (run.atom && policy.variables === false) {
        cleaned.push(
          makeRun(atomToken(run.atom), run.marks, run.href, runStyle(run)),
        );
        continue;
      }
      const marks = run.marks.filter((mark) => policy.marks.includes(mark));
      const href = policy.links ? run.href : undefined;
      const own = runStyle(run);
      const style = {
        ...(policy.colors === false
          ? {}
          : { color: own.color, highlight: own.highlight }),
        ...(policy.fontSize === false ? {} : { fontSize: own.fontSize }),
      };
      cleaned.push(
        run.atom
          ? makeAtomRun(run.atom, marks, href, style)
          : makeRun(run.text, marks, href, style),
      );
    }
    const runs = normalizeRuns(cleaned);
    let allowed = true;
    switch (block.type) {
      case 'heading':
        allowed = policy.headingLevels.includes(block.level ?? 1);
        break;
      case 'quote':
        allowed = policy.quote;
        break;
      case 'list-item':
        allowed = policy[block.list ?? 'bullet'];
        break;
      case 'code':
        allowed = policy.code;
        break;
      case 'divider':
        if (policy.divider) {
          out.push(block);
        }
        continue;
      case 'image':
        if (policy.images !== false) {
          out.push(block);
        }
        continue;
      case 'template':
        if (policy.variables !== false) {
          out.push(block);
        }
        continue;
      case 'button':
      case 'spacer':
      case 'social':
      case 'page-break':
      case 'signature':
      case 'toc':
        if (policy.layout !== false) {
          out.push(block);
        }
        continue;
      case 'table-cell':
        allowed = policy.tables !== false;
        break;
    }
    out.push(
      allowed
        ? { ...block, runs: block.type === 'code' ? codeRuns(runs) : runs }
        : makeBlock('paragraph', runs, { ...layoutOf(block), id: block.id }),
    );
  }
  const kept =
    policy.layout === false
      ? out.map((block) => {
          if (!block.region) return block;
          const copy = { ...block };
          delete (copy as { region?: AndesRichTextRegion | undefined }).region;
          return copy;
        })
      : out;
  return normalizeRegions(
    normalizeTables(fixListDepths(kept.length > 0 ? kept : [paragraph()])),
  );
}

/**
 * Keeps every table a full grid: its cells next to each other, row by row, each row as wide as
 * the widest, so a table never has a hole whatever an edit or a stored document did.
 */
export function normalizeTables(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextBlock[] {
  if (!blocks.some((block) => block.type === 'table-cell')) {
    return [...blocks];
  }
  const out: AndesRichTextBlock[] = [];
  let i = 0;
  while (i < blocks.length) {
    const block = present(blocks[i]);
    if (block.type !== 'table-cell' || !block.cell) {
      out.push(block);
      i += 1;
      continue;
    }
    const table = block.cell.table;
    const group: AndesRichTextBlock[] = [];
    while (
      i < blocks.length &&
      present(blocks[i]).type === 'table-cell' &&
      present(blocks[i]).cell?.table === table
    ) {
      group.push(present(blocks[i]));
      i += 1;
    }
    out.push(...gridOf(group));
  }
  return out;
}

/** A whole number of rows or columns from 2 up to the limit; `undefined` for a single one. */
export function cellSpan(value: number | undefined): number | undefined {
  if (value === undefined || !Number.isFinite(value) || value < 2) {
    return undefined;
  }
  return Math.min(Math.trunc(value), ANDES_RICH_TEXT_MAX_CELL_SPAN);
}

/** The rows and columns of a table, merged cells counted by what they cover. */
export function tableSize(cells: readonly AndesRichTextBlock[]): {
  rows: number;
  cols: number;
} {
  let rows = 0;
  let cols = 0;
  for (const { cell } of cells) {
    rows = Math.max(rows, (cell?.row ?? 0) + (cell?.rowspan ?? 1));
    cols = Math.max(cols, (cell?.col ?? 0) + (cell?.colspan ?? 1));
  }
  return { rows, cols };
}

/**
 * The table as rows of places: a cell sits at its first place and the places it covers are
 * empty, so a writer prints what is there and a text format pads what is not.
 */
export function tableGrid(
  cells: readonly AndesRichTextBlock[],
): (AndesRichTextBlock | undefined)[][] {
  const { rows, cols } = tableSize(cells);
  const grid = Array.from({ length: rows }, () =>
    new Array<AndesRichTextBlock | undefined>(cols).fill(undefined),
  );
  for (const block of cells) {
    const row = grid[block.cell?.row ?? 0];
    if (row) row[block.cell?.col ?? 0] = block;
  }
  return grid;
}

/** Each column's width, from the cells of the first row (`undefined` where none is set). */
export function tableWidths(
  cells: readonly AndesRichTextBlock[],
): (number | undefined)[] {
  const out = new Array<number | undefined>(tableSize(cells).cols).fill(
    undefined,
  );
  for (const { cell } of cells) {
    if (!cell || cell.row !== 0) continue;
    if (cell.colspan) {
      cell.widths?.forEach((width, i) => {
        if (width > 0) out[cell.col + i] = width;
      });
    } else if (cell.width) {
      out[cell.col] = cell.width;
    }
  }
  return out;
}

interface PlacedCell {
  readonly source: AndesRichTextBlock;
  readonly row: number;
  readonly col: number;
  readonly colspan: number;
  rowspan: number;
}

/**
 * Lays the cells out the way a browser does: in each row they take the next free places, in
 * their order. Places nothing covers get empty cells, and a repeated row is never crossed.
 */
function gridOf(cells: readonly AndesRichTextBlock[]): AndesRichTextBlock[] {
  const rows = new Map<number, AndesRichTextBlock[]>();
  for (const cell of cells) {
    const row = cell.cell?.row ?? 0;
    const list = rows.get(row) ?? [];
    list.push(cell);
    rows.set(row, list);
  }
  const ordered = [...rows.entries()].sort((a, b) => a[0] - b[0]);
  const table = present(cells[0]).cell?.table ?? andesRichTextBlockId();
  const placed: PlacedCell[] = [];
  const eachOf = new Map<number, string>();
  const taken = new Set<string>();
  let next = 0;
  let covered = 0;
  for (const [index, list] of ordered) {
    // A gap in the row numbers stays only where a merged cell covers it.
    const at = Math.min(Math.max(index, next), Math.max(next, covered));
    next = at + 1;
    const sorted = [...list].sort(
      (a, b) => (a.cell?.col ?? 0) - (b.cell?.col ?? 0),
    );
    const each = sorted.find((cell) => cell.cell?.each)?.cell?.each;
    if (each) {
      eachOf.set(at, each);
      for (const above of placed) {
        if (above.row < at && above.row + above.rowspan > at) {
          above.rowspan = at - above.row;
          for (let c = above.col; c < above.col + above.colspan; c++) {
            taken.delete(`${at},${c}`);
          }
        }
      }
    }
    let col = 0;
    for (const source of sorted) {
      while (taken.has(`${at},${col}`)) col += 1;
      const wanted = cellSpan(source.cell?.colspan) ?? 1;
      let colspan = 1;
      while (colspan < wanted && !taken.has(`${at},${col + colspan}`)) {
        colspan += 1;
      }
      const rowspan = each ? 1 : (cellSpan(source.cell?.rowspan) ?? 1);
      for (let r = at; r < at + rowspan; r++) {
        for (let c = col; c < col + colspan; c++) taken.add(`${r},${c}`);
      }
      placed.push({ source, row: at, col, colspan, rowspan });
      covered = Math.max(covered, at + rowspan);
      col += colspan;
    }
  }
  const height = Math.max(next, ...placed.map((p) => p.row + p.rowspan));
  const width = Math.max(...placed.map((p) => p.col + p.colspan));
  const byPlace = new Map(placed.map((p) => [`${p.row},${p.col}`, p]));
  const out: AndesRichTextBlock[] = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const found = byPlace.get(`${r},${c}`);
      const covering = placed.some(
        (p) =>
          r >= p.row &&
          r < p.row + p.rowspan &&
          c >= p.col &&
          c < p.col + p.colspan,
      );
      if (!found && covering) continue;
      const source = found?.source;
      const each = eachOf.get(r);
      const colspan = found?.colspan ?? 1;
      const rowspan = found?.rowspan ?? 1;
      const widths = source?.cell?.widths?.slice(0, colspan);
      const single = source?.cell?.width ?? source?.cell?.widths?.[0];
      const cell: AndesRichTextCell = {
        table,
        row: r,
        col: c,
        ...(source?.cell?.header ? { header: true } : {}),
        ...(each ? { each } : {}),
        ...(r === 0 && colspan === 1 && single ? { width: single } : {}),
        ...(colspan > 1 ? { colspan } : {}),
        ...(rowspan > 1 ? { rowspan } : {}),
        ...(r === 0 && colspan > 1 && widths?.some((w) => w > 0)
          ? { widths }
          : {}),
      };
      out.push(
        source ? { ...source, cell } : makeBlock('table-cell', [], { cell }),
      );
    }
  }
  return out;
}

/** The first `budget` characters of the blocks (a block break counts as one). */
export function truncateBlocks(
  blocks: readonly AndesRichTextBlock[],
  budget: number,
): AndesRichTextBlock[] {
  const out: AndesRichTextBlock[] = [];
  let left = budget;
  for (const block of blocks) {
    if (left < 0 || (out.length > 0 && left === 0)) {
      break;
    }
    if (out.length > 0) {
      left -= 1;
    }
    const length = blockLength(block);
    if (length <= left) {
      out.push(block);
      left -= length;
    } else {
      out.push({ ...block, runs: sliceRuns(block.runs, 0, Math.max(left, 0)) });
      left = 0;
    }
  }
  return out;
}
