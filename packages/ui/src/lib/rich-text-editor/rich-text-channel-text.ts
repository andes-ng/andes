/**
 * The text rules of the plain channels, without a DOM: how SMS counts and splits a message, and
 * how a lightweight markup is written from formatted runs and read back the way the recipient's
 * application shows it.
 */
import type { AndesRichTextMark } from './rich-text-model';

/** A lightweight markup as data: what opens and closes each mark, and how lines are prefixed. */
export interface AndesMarkupSyntax {
  readonly marks: Partial<
    Record<AndesRichTextMark, readonly [open: string, close: string]>
  >;
  /** Around a code block, each on its own line. */
  readonly codeBlock?: readonly [open: string, close: string] | undefined;
  readonly quote?: string | undefined;
  readonly bullet?: string | undefined;
}

/** The markup most chat applications share. */
export const ANDES_MARKUP_CHAT: AndesMarkupSyntax = {
  marks: {
    bold: ['*', '*'],
    italic: ['_', '_'],
    strike: ['~', '~'],
    code: ['`', '`'],
  },
  codeBlock: ['```', '```'],
  quote: '> ',
  bullet: '- ',
};

/* ------------------------------------------------------------------------------------- SMS */

// The GSM 03.38 default alphabet (one unit each) and its extension table (two units each).
const GSM_BASIC = new Set(
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà',
);
const GSM_EXTENDED = new Set('\f^{}\\[~]|€');

export interface AndesSmsSegments {
  readonly encoding: 'GSM-7' | 'UCS-2';
  /** GSM-7 septets or UCS-2 code units. */
  readonly units: number;
  readonly segments: number;
  /** The units one segment holds at this length. */
  readonly perSegment: number;
}

/**
 * How a message is billed: one character outside the GSM alphabet turns the whole of it into
 * UCS-2, and a long one loses room in every part to the header that joins them. A character
 * that takes two units is never split between two parts.
 */
export function andesSmsSegments(text: string): AndesSmsSegments {
  const characters = [...text];
  const gsm = characters.every(
    (char) => GSM_BASIC.has(char) || GSM_EXTENDED.has(char),
  );
  const sizes = characters.map((char) =>
    gsm ? (GSM_EXTENDED.has(char) ? 2 : 1) : char.length,
  );
  const units = sizes.reduce((total, size) => total + size, 0);
  const single = gsm ? 160 : 70;
  const encoding = gsm ? 'GSM-7' : 'UCS-2';
  if (units <= single) {
    return { encoding, units, segments: units ? 1 : 0, perSegment: single };
  }
  const perSegment = gsm ? 153 : 67;
  let segments = 1;
  let used = 0;
  for (const size of sizes) {
    if (used + size > perSegment) {
      segments += 1;
      used = 0;
    }
    used += size;
  }
  return { encoding, units, segments, perSegment };
}

/* ---------------------------------------------------------------------------------- markup */

export interface AndesMarkupRun {
  readonly text: string;
  readonly marks: readonly AndesRichTextMark[];
}

/**
 * Writes runs with their delimiters. A delimiter must touch a letter, so the spaces at the ends
 * of a formatted stretch are moved outside it, and nothing stays open across a line break.
 */
export function andesMarkupWrite(
  runs: readonly AndesMarkupRun[],
  syntax: AndesMarkupSyntax,
): string {
  const pieces = runs.flatMap((run) =>
    run.text
      .split(/(\n)/)
      .filter((text) => text !== '')
      .map((text) => ({
        text,
        marks:
          text === '\n' ? [] : run.marks.filter((mark) => syntax.marks[mark]),
      })),
  );
  let out = '';
  let spaces = '';
  const open: AndesRichTextMark[] = [];
  const closeDownTo = (length: number) => {
    while (open.length > length) {
      out += syntax.marks[open.pop() as AndesRichTextMark]?.[1] ?? '';
    }
  };
  for (const piece of pieces) {
    const core = piece.text.trim();
    if (core === '') {
      if (piece.text === '\n') {
        closeDownTo(0);
        out += spaces + piece.text;
        spaces = '';
      } else {
        spaces += piece.text;
      }
      continue;
    }
    const lead = piece.text.slice(0, piece.text.indexOf(core));
    const trail = piece.text.slice(lead.length + core.length);
    const kept = open.findIndex((mark) => !piece.marks.includes(mark));
    closeDownTo(kept === -1 ? open.length : kept);
    out += spaces + lead;
    for (const mark of piece.marks) {
      if (!open.includes(mark)) {
        out += syntax.marks[mark]?.[0] ?? '';
        open.push(mark);
      }
    }
    out += core;
    spaces = trail;
  }
  closeDownTo(0);
  return out + spaces;
}

const WORD = /[\p{L}\p{N}]/u;
const isWord = (char: string | undefined) => !!char && WORD.test(char);
const isSpace = (char: string | undefined) => !char || /\s/.test(char);

/**
 * Reads marked text as the recipient's application does: a delimiter formats only when the
 * opening one does not follow a letter and precedes a non-space, and the closing one does the
 * reverse, on the same line. Anything else stays as typed.
 */
export function andesMarkupRead(
  text: string,
  syntax: AndesMarkupSyntax,
): AndesMarkupRun[] {
  const delimiters = (
    Object.entries(syntax.marks) as [
      AndesRichTextMark,
      readonly [string, string],
    ][]
  ).sort((a, b) => b[1][0].length - a[1][0].length);
  const out: { text: string; marks: AndesRichTextMark[] }[] = [];
  const push = (value: string, marks: readonly AndesRichTextMark[]) => {
    const last = out[out.length - 1];
    if (last && last.marks.join() === marks.join()) last.text += value;
    else if (value) out.push({ text: value, marks: [...marks] });
  };
  const closing = (from: number, close: string) => {
    let at = text.indexOf(close, from + 1);
    const line = text.indexOf('\n', from);
    while (at !== -1 && (line === -1 || at < line)) {
      if (!isSpace(text[at - 1]) && !isWord(text[at + close.length])) return at;
      at = text.indexOf(close, at + 1);
    }
    return -1;
  };
  const read = (
    start: number,
    end: number,
    marks: readonly AndesRichTextMark[],
  ) => {
    let plain = start;
    let at = start;
    while (at < end) {
      const found = delimiters.find(
        ([mark, [open]]) => !marks.includes(mark) && text.startsWith(open, at),
      );
      if (found) {
        const [mark, [open, close]] = found;
        const from = at + open.length;
        const to =
          !isWord(text[at - 1]) && !isSpace(text[from])
            ? closing(from, close)
            : -1;
        if (to !== -1 && to + close.length <= end) {
          push(text.slice(plain, at), marks);
          const inner = [...marks, mark];
          // Inside code, the other delimiters are only characters.
          if (mark === 'code') push(text.slice(from, to), inner);
          else read(from, to, inner);
          at = plain = to + close.length;
          continue;
        }
      }
      at += 1;
    }
    push(text.slice(plain, end), marks);
  };
  read(0, text.length, []);
  return out;
}
