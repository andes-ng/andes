/**
 * Find and replace over the document model. Positions are the model's own (a block and a
 * character offset, a variable chip being one character), so nothing here touches the DOM and a
 * search never becomes part of the value or of the undo history.
 */
import { computed, signal, type Signal } from '@angular/core';

import {
  createState,
  isTextBlock,
  makeRun,
  ANDES_RICH_TEXT_ATOM,
  runNear,
  sliceRuns,
  spliceRuns,
  type AndesRichTextBlock,
  type AndesRichTextPoint,
  type AndesRichTextState,
} from './rich-text-model';
import { present } from './present';

export interface AndesRichTextFindOptions {
  readonly matchCase?: boolean;
  readonly wholeWord?: boolean;
}

/** One occurrence, inside a single block: a search never runs from one block into the next. */
export interface AndesRichTextMatch {
  readonly index: number;
  readonly from: number;
  readonly to: number;
}

const WORD = /[\p{L}\p{N}\p{M}_]/u;

/** Lower case that keeps every offset where it was (a few letters grow when lowered). */
function fold(text: string): string {
  return Array.from(text, (character) => {
    const lower = character.toLowerCase();
    return lower.length === character.length ? lower : character;
  }).join('');
}

/** The whole code point ending at `end`, or starting at `start`. */
const before = (text: string, end: number): string =>
  Array.from(text.slice(Math.max(end - 2, 0), end)).pop() ?? '';
const after = (text: string, start: number): string =>
  Array.from(text.slice(start, start + 2))[0] ?? '';

export function andesRichTextFindMatches(
  blocks: readonly AndesRichTextBlock[],
  query: string,
  options: AndesRichTextFindOptions = {},
): AndesRichTextMatch[] {
  const matches: AndesRichTextMatch[] = [];
  if (query === '' || query.includes(ANDES_RICH_TEXT_ATOM)) {
    return matches;
  }
  const normalize = options.matchCase ? (text: string) => text : fold;
  const needle = normalize(query);
  blocks.forEach((block, index) => {
    if (!isTextBlock(block)) return;
    const text = block.runs.map((run) => run.text).join('');
    const haystack = normalize(text);
    let from = haystack.indexOf(needle);
    while (from !== -1) {
      const to = from + needle.length;
      const whole =
        !options.wholeWord ||
        (!WORD.test(before(text, from)) && !WORD.test(after(text, to)));
      if (whole) matches.push({ index, from, to });
      from = haystack.indexOf(needle, whole ? to : from + 1);
    }
  });
  return matches;
}

const LETTER = /\p{Lu}|\p{Ll}|\p{Lt}/gu;

/**
 * `text` with the capitals of the word it takes the place of: all capitals stay all capitals and
 * an initial capital is kept. Lower case, mixed capitals and text without letters leave it as
 * typed, which is also what keeps a name like "iPhone" intact.
 */
function withCapitalsOf(found: string, text: string): string {
  const letters = found.match(LETTER) ?? [];
  const [first, ...rest] = letters.map(
    (letter) => letter !== letter.toLowerCase(),
  );
  if (!first) return text;
  if (rest.length > 0 && rest.every(Boolean)) return text.toUpperCase();
  if (rest.some(Boolean)) return text;
  return text.replace(/\p{L}/u, (letter) => letter.toUpperCase());
}

/** What is written over a match: as typed when the search matches case. */
function written(
  block: AndesRichTextBlock,
  match: AndesRichTextMatch,
  text: string,
  options: AndesRichTextFindOptions,
): string {
  if (options.matchCase) return text;
  const found = block.runs
    .map((run) => run.text)
    .join('')
    .slice(match.from, match.to);
  return withCapitalsOf(found, text);
}

/** The block with the match swapped for `text`, in the format of the first character replaced. */
function replaceIn(
  block: AndesRichTextBlock,
  match: AndesRichTextMatch,
  text: string,
): AndesRichTextBlock {
  const first =
    sliceRuns(block.runs, match.from, match.from + 1)[0] ??
    runNear(block.runs, match.from);
  const insert = first
    ? [makeRun(text, first.marks, first.href, first)]
    : [makeRun(text)];
  return {
    ...block,
    runs: spliceRuns(block.runs, match.from, match.to, insert),
  };
}

function withBlocks(
  state: AndesRichTextState,
  blocks: readonly AndesRichTextBlock[],
  selection = state.selection,
): AndesRichTextState {
  return createState(blocks, selection);
}

/** Replaces one match and leaves the caret after what was written. */
export function andesRichTextReplaceOne(
  state: AndesRichTextState,
  match: AndesRichTextMatch,
  text: string,
  options: AndesRichTextFindOptions = {},
): AndesRichTextState {
  const insert = written(
    present(state.blocks[match.index]),
    match,
    text,
    options,
  );
  const blocks = state.blocks.map((block, index) =>
    index === match.index ? replaceIn(block, match, insert) : block,
  );
  const end = { index: match.index, offset: match.from + insert.length };
  return withBlocks(state, blocks, { anchor: end, focus: end });
}

/** Replaces every match as one new state, so a single undo brings them all back. */
export function andesRichTextReplaceAll(
  state: AndesRichTextState,
  matches: readonly AndesRichTextMatch[],
  text: string,
  options: AndesRichTextFindOptions = {},
): AndesRichTextState {
  if (matches.length === 0) return state;
  const blocks = [...state.blocks];
  // From the last one back, so the offsets of those still to come stay true.
  for (let i = matches.length - 1; i >= 0; i--) {
    const match = present(matches[i]);
    const block = present(blocks[match.index]);
    blocks[match.index] = replaceIn(
      block,
      match,
      written(block, match, text, options),
    );
  }
  return withBlocks(state, blocks);
}

/**
 * What a search box holds: the query, the options and which match is the current one. The current
 * match is remembered as a place in the text, so it survives edits: it is the first match at or
 * after that place.
 */
export class AndesRichTextFindSession {
  readonly open = signal(false);
  readonly query = signal('');
  readonly replacement = signal('');
  readonly matchCase = signal(false);
  readonly wholeWord = signal(false);
  private readonly place = signal<AndesRichTextPoint>({ index: 0, offset: 0 });

  readonly matches: Signal<readonly AndesRichTextMatch[]> = computed(() =>
    this.open()
      ? andesRichTextFindMatches(this.blocks(), this.query(), {
          matchCase: this.matchCase(),
          wholeWord: this.wholeWord(),
        })
      : [],
  );

  /** The index of the current match, or -1 when there is none. */
  private readonly currentIndex = computed(() => {
    const matches = this.matches();
    if (matches.length === 0) return -1;
    const { index, offset } = this.place();
    const found = matches.findIndex(
      (match) =>
        match.index > index || (match.index === index && match.from >= offset),
    );
    return Math.max(found, 0);
  });

  readonly current = computed<AndesRichTextMatch | null>(
    () => this.matches()[this.currentIndex()] ?? null,
  );

  readonly position = computed(() => ({
    current: this.currentIndex() + 1,
    total: this.matches().length,
  }));

  constructor(private readonly blocks: Signal<readonly AndesRichTextBlock[]>) {}

  start(caret: AndesRichTextPoint): void {
    this.place.set(caret);
    this.open.set(true);
  }

  close(): void {
    this.open.set(false);
  }

  /** Moves the current place: the next match from there becomes the current one. */
  seek(place: AndesRichTextPoint): void {
    this.place.set(place);
  }

  next(): void {
    this.step(1);
  }

  previous(): void {
    this.step(-1);
  }

  private step(by: number): void {
    const matches = this.matches();
    if (matches.length === 0) return;
    const at = (this.currentIndex() + by + matches.length) % matches.length;
    const match = present(matches[at]);
    this.place.set({ index: match.index, offset: match.from });
  }
}
