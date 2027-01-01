import {
  inlineText,
  normalizeLabel,
  parseInline,
  type InlineOptions,
  type LinkReference,
} from './markdown-inline';
import type {
  AndesMarkdownAlertKind,
  AndesMarkdownAlign,
  AndesMarkdownBlock,
  AndesMarkdownCell,
  AndesMarkdownDocument,
  AndesMarkdownFootnote,
  AndesMarkdownInline,
  AndesMarkdownListItem,
  AndesMarkdownParseOptions,
} from './markdown-types';

/*
 * The block half of the Markdown parser, and its public entry point. It reads CommonMark's
 * blocks (headings, paragraphs, fenced and indented code, quotes, nested lists, thematic breaks)
 * plus the GFM tables, task lists, footnotes and callouts, link reference definitions and, on
 * request, `$$` formulas, and produces a plain tree: it never produces HTML, and a
 * `<` in the text stays text. Not read: raw HTML. Definitions are read at the top level only.
 *
 * It is incremental. Handed the document it returned for a shorter text, it keeps every block
 * that a blank line or a following block has closed and parses only from the last block on, so
 * the blocks of a growing stream keep their identity and the page keeps their elements.
 */

/** A line of the source; past either end there is nothing, which reads as a blank line. */
const lineAt = (lines: readonly string[], index: number): string =>
  lines[index] ?? '';

/** A capture group of a match; a group that took no part reads as empty. */
const group = (match: RegExpExecArray, index: number): string =>
  match[index] ?? '';

/** Nesting deeper than this is read as plain text, so a hostile document cannot blow the stack. */
const MAX_DEPTH = 24;

/** Lower-case, dash-separated, unicode-aware fragment id of a heading's text. */
export function andesSlugifyMarkdown(text: string): string {
  let out = '';
  let pendingDash = false;
  for (const ch of text.toLowerCase()) {
    if (/[\p{L}\p{N}\p{M}_]/u.test(ch)) {
      if (pendingDash && out) {
        out += '-';
      }
      pendingDash = false;
      out += ch;
    } else if (/[\s-]/u.test(ch)) {
      pendingDash = true;
    }
  }
  return out;
}

/** Hands out heading ids that never repeat inside a document. */
class Slugger {
  private readonly used = new Set<string>();
  private readonly next = new Map<string, number>();

  seed(id: string): void {
    this.used.add(id);
  }

  unique(slug: string): string {
    const base = slug || 'section';
    let id = base;
    let n = this.next.get(base) ?? 0;
    while (this.used.has(id)) {
      n++;
      id = `${base}-${n}`;
    }
    this.next.set(base, n);
    this.used.add(id);
    return id;
  }
}

interface Context {
  /** For the block at the end of the text: still open while a stream is arriving. */
  readonly inline: InlineOptions;
  /** For every other block: closed, so nothing is completed. */
  readonly settled: InlineOptions;
  readonly slugger: Slugger;
  /** Set for the pass that only gathers definitions: it reads blocks and skips inline markup. */
  readonly collect?: Definitions;
}

interface Definitions {
  readonly references: Map<string, LinkReference>;
  /** The lines of each footnote, still unparsed. */
  readonly footnotes: Map<string, string[]>;
}

const FOOTNOTE = /^ {0,3}\[\^([A-Za-z0-9_-]{1,64})\]:(.*)$/;
const REFERENCE = /^ {0,3}\[([^\]^][^\]]{0,200})\]:(.*)$/;
const CALLOUT = /^\[!(note|tip|important|warning|caution)\][ \t]*$/i;

/** The address and optional title after `[label]:`, or `null` when the line is not a definition. */
function referenceTarget(rest: string): LinkReference | null {
  const text = rest.trim();
  const angle = text.startsWith('<');
  const end = angle ? text.indexOf('>') : text.search(/[ \t]|$/);
  const href = text.slice(angle ? 1 : 0, end);
  const after = text.slice(end + (angle ? 1 : 0)).trim();
  if (!href) {
    return null;
  }
  if (!after) {
    return { href, title: null };
  }
  const closer = after.startsWith('(') ? ')' : after.charAt(0);
  return `"')`.includes(closer) && after.length > 1 && after.endsWith(closer)
    ? { href, title: after.slice(1, -1) }
    : null;
}

/** The lines of the footnote that starts at `from`: its first line and the indented ones after. */
function footnoteLines(
  lines: readonly string[],
  from: number,
  length: number,
  first: string,
): { body: string[]; next: number } {
  const body = [first.trimStart()];
  let j = from + 1;
  for (; j < length; j++) {
    const current = lineAt(lines, j);
    if (isBlank(current)) {
      body.push('');
    } else if (indentOf(current) >= 2) {
      body.push(current.slice(Math.min(4, indentOf(current))));
    } else {
      break;
    }
  }
  return { body, next: j };
}

type Draft = AndesMarkdownBlock;

// These two run on every line at every nesting level, so the scan is left to the engine.
const NOT_SPACE = /[^ ]/;
const NOT_BLANK = /[^ \t]/;

function indentOf(line: string): number {
  const at = line.search(NOT_SPACE);
  return at < 0 ? line.length : at;
}

function isBlank(line: string): boolean {
  return !NOT_BLANK.test(line);
}

/** Expands the tabs of the indentation to four-space stops. */
function expandIndent(line: string): string {
  if (!line.includes('\t')) {
    return line;
  }
  let column = 0;
  let i = 0;
  for (; i < line.length; i++) {
    if (line[i] === ' ') {
      column++;
    } else if (line[i] === '\t') {
      column += 4 - (column % 4);
    } else {
      break;
    }
  }
  return ' '.repeat(column) + line.slice(i);
}

function isHr(line: string): boolean {
  if (indentOf(line) > 3) {
    return false;
  }
  let mark = '';
  let count = 0;
  for (const ch of line) {
    if (ch === ' ' || ch === '\t') {
      continue;
    }
    if (ch !== '-' && ch !== '*' && ch !== '_') {
      return false;
    }
    if (mark && ch !== mark) {
      return false;
    }
    mark = ch;
    count++;
  }
  return count >= 3;
}

const ATX = /^ {0,3}(#{1,6})(?![^ \t])(.*)$/;
const FENCE = /^( {0,3})(`{3,}|~{3,})(.*)$/;
// `s` lets the content match any character, so it never fails and sends the spaces before it
// back to be split again: a long run of them costs one pass.
const BULLET = /^( {0,3})([-+*])( +|$)(.*)$/s;
const ORDERED = /^( {0,3})(\d{1,9})([.)])( +|$)(.*)$/s;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const TASK = /^\[([ xX])\](?:[ \t]+|$)/;

function atxContent(raw: string): string {
  let content = raw.trim();
  let end = content.length;
  while (end > 0 && content[end - 1] === '#') {
    end--;
  }
  if (end === 0) {
    return '';
  }
  if (end < content.length && content[end - 1] === ' ') {
    content = content.slice(0, end).trimEnd();
  }
  return content;
}

interface Marker {
  readonly ordered: boolean;
  readonly kind: string;
  readonly number: number;
  readonly indent: number;
  /** Width from the line start to the first character of the item's content. */
  readonly contentIndent: number;
  /** The first line of the item, without its marker. */
  readonly first: string;
  readonly empty: boolean;
}

function markerOf(line: string): Marker | null {
  const bullet = BULLET.exec(line);
  if (bullet && !isHr(line)) {
    return markerFrom(
      false,
      group(bullet, 2),
      0,
      group(bullet, 1),
      group(bullet, 2),
      group(bullet, 3),
      group(bullet, 4),
    );
  }
  const ordered = ORDERED.exec(line);
  if (ordered) {
    return markerFrom(
      true,
      group(ordered, 3),
      parseInt(group(ordered, 2), 10),
      group(ordered, 1),
      group(ordered, 2) + group(ordered, 3),
      group(ordered, 4),
      group(ordered, 5),
    );
  }
  return null;
}

function markerFrom(
  ordered: boolean,
  kind: string,
  number: number,
  indent: string,
  token: string,
  spaces: string,
  rest: string,
): Marker {
  const empty = rest.trim() === '';
  const base = indent.length + token.length;
  // Five or more spaces after the marker start an indented code block inside the item.
  const wide = spaces.length >= 5 && !empty;
  const contentIndent = empty || wide ? base + 1 : base + spaces.length;
  return {
    ordered,
    kind,
    number,
    indent: indent.length,
    contentIndent,
    first: wide ? ' '.repeat(spaces.length - 1) + rest : rest,
    empty,
  };
}

/** `true` when `line` begins a block that interrupts a paragraph. */
function interrupts(line: string, containers: boolean): boolean {
  if (indentOf(line) > 3) {
    return false;
  }
  if (FENCE.test(line) || ATX.test(line) || isHr(line) || FOOTNOTE.test(line)) {
    return true;
  }
  if (!containers) {
    return false;
  }
  if (/^ {0,3}>/.test(line)) {
    return true;
  }
  const marker = markerOf(line);
  // Only a non-empty bullet, or an ordered list that starts at 1, may interrupt a paragraph.
  return (
    marker !== null && !marker.empty && (!marker.ordered || marker.number === 1)
  );
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) {
    s = s.slice(1);
  }
  if (s.endsWith('|') && !s.endsWith('\\|')) {
    s = s.slice(0, -1);
  }
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      current += '|';
      i++;
    } else if (s[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += s[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function alignOf(cell: string): AndesMarkdownAlign | undefined {
  if (!/^:?-+:?$/.test(cell)) {
    return undefined;
  }
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  return left && right ? 'center' : right ? 'right' : left ? 'left' : null;
}

function delimiterRow(line: string): AndesMarkdownAlign[] | null {
  if (!line.includes('-') || indentOf(line) > 3) {
    return null;
  }
  const aligns: AndesMarkdownAlign[] = [];
  for (const cell of splitRow(line)) {
    const align = alignOf(cell);
    if (align === undefined) {
      return null;
    }
    aligns.push(align);
  }
  return aligns;
}

/** One top-level block plus whether it reaches the end of the text. */
function parseBlocks(
  lines: readonly string[],
  context: Context,
  tail: boolean,
  depth: number,
): Draft[] {
  let length = lines.length;
  while (length > 0 && isBlank(lineAt(lines, length - 1))) {
    length--;
  }
  const containers = depth < MAX_DEPTH;
  const blocks: Draft[] = [];
  const inline = (text: string, isTail: boolean): AndesMarkdownInline[] =>
    context.collect
      ? []
      : parseInline(text, isTail ? context.inline : context.settled);

  let i = 0;
  while (i < length) {
    const line = lineAt(lines, i);
    if (isBlank(line)) {
      i++;
      continue;
    }
    const start = i;
    const indent = indentOf(line);

    // Indented code.
    if (indent >= 4) {
      let j = i;
      const code: string[] = [];
      while (
        j < length &&
        (isBlank(lineAt(lines, j)) || indentOf(lineAt(lines, j)) >= 4)
      ) {
        code.push(lineAt(lines, j).slice(4));
        j++;
      }
      while (code.length > 0 && isBlank(code[code.length - 1] ?? '')) {
        code.pop();
        j--;
      }
      blocks.push({
        type: 'code',
        language: '',
        value: code.join('\n'),
        closed: true,
        line: start,
        lineEnd: j,
      });
      i = j;
      continue;
    }

    // Footnote and link reference definitions draw nothing where they are written.
    if (depth === 0) {
      const note = FOOTNOTE.exec(line);
      if (note) {
        const { body, next } = footnoteLines(lines, i, length, group(note, 2));
        context.collect?.footnotes.set(group(note, 1), body);
        i = next;
        continue;
      }
      const reference = REFERENCE.exec(line);
      const target = reference && referenceTarget(group(reference, 2));
      if (reference && target) {
        const label = normalizeLabel(group(reference, 1));
        if (!context.collect?.references.has(label)) {
          context.collect?.references.set(label, target);
        }
        i++;
        continue;
      }
    }

    // Formula block.
    if (context.inline.math && line.trimStart().startsWith('$$')) {
      const opening = line.trim().slice(2);
      const oneLine = opening.length > 2 && opening.endsWith('$$');
      const body = [oneLine ? opening.slice(0, -2) : opening];
      let j = i + 1;
      let open = !oneLine;
      for (; open && j < length; j++) {
        const current = lineAt(lines, j).trimEnd();
        open = !current.endsWith('$$');
        body.push(open ? current : current.slice(0, -2));
      }
      blocks.push({
        type: 'math',
        value: body.join('\n').trim(),
        closed: !open,
        line: start,
        lineEnd: j,
      });
      i = j;
      continue;
    }

    // Fenced code.
    const fence = FENCE.exec(line);
    if (
      fence &&
      !(group(fence, 2).charAt(0) === '`' && group(fence, 3).includes('`'))
    ) {
      const mark = group(fence, 2).charAt(0);
      const size = group(fence, 2).length;
      const info = group(fence, 3).trim();
      const code: string[] = [];
      let j = i + 1;
      let closed = false;
      for (; j < length; j++) {
        const close = FENCE.exec(lineAt(lines, j));
        if (
          close &&
          group(close, 2).charAt(0) === mark &&
          group(close, 2).length >= size &&
          group(close, 3).trim() === ''
        ) {
          closed = true;
          j++;
          break;
        }
        code.push(
          lineAt(lines, j).slice(
            Math.min(group(fence, 1).length, indentOf(lineAt(lines, j))),
          ),
        );
      }
      blocks.push({
        type: 'code',
        language: (info.split(/\s+/, 1)[0] ?? '').toLowerCase(),
        value: code.join('\n'),
        closed,
        line: start,
        lineEnd: j,
      });
      i = j;
      continue;
    }

    // ATX heading.
    const atx = ATX.exec(line);
    if (atx) {
      const content = atxContent(atx[2] ?? '');
      blocks.push(
        heading(
          group(atx, 1).length as 1 | 2 | 3 | 4 | 5 | 6,
          content,
          inline(content, tail && i === length - 1),
          start,
          i + 1,
          context,
        ),
      );
      i++;
      continue;
    }

    // Thematic break.
    if (isHr(line)) {
      blocks.push({ type: 'hr', line: start, lineEnd: i + 1 });
      i++;
      continue;
    }

    // Block quote.
    if (containers && /^ {0,3}>/.test(line)) {
      const quoted: string[] = [];
      let j = i;
      while (j < length) {
        const current = lineAt(lines, j);
        const marker = /^ {0,3}> ?/.exec(current);
        if (marker) {
          quoted.push(current.slice(group(marker, 0).length));
        } else if (
          !isBlank(current) &&
          !isBlank(quoted[quoted.length - 1] ?? '') &&
          !interrupts(current, containers)
        ) {
          quoted.push(current.trimStart());
        } else {
          break;
        }
        j++;
      }
      const kind = CALLOUT.exec(quoted[0] ?? '');
      const hasBody = quoted.slice(1).some((text) => !isBlank(text));
      const alert =
        kind && (hasBody || (context.inline.streaming && tail && j === length))
          ? (group(kind, 1).toLowerCase() as AndesMarkdownAlertKind)
          : null;
      blocks.push({
        type: 'blockquote',
        ...(alert && { alert }),
        children: parseBlocks(
          alert ? quoted.slice(1) : quoted,
          context,
          tail && j === length,
          depth + 1,
        ),
        line: start,
        lineEnd: j,
      });
      i = j;
      continue;
    }

    // List.
    const marker = containers ? markerOf(line) : null;
    if (marker) {
      const list = parseList(lines, i, length, marker, context, tail, depth);
      blocks.push(list.block);
      i = list.next;
      continue;
    }

    // Table.
    if (line.includes('|') && i + 1 < length) {
      const aligns = delimiterRow(lineAt(lines, i + 1));
      const header = splitRow(line);
      if (aligns && aligns.length === header.length) {
        let j = i + 2;
        const rows: string[][] = [];
        while (
          j < length &&
          !isBlank(lineAt(lines, j)) &&
          !(
            FENCE.test(lineAt(lines, j)) ||
            ATX.test(lineAt(lines, j)) ||
            isHr(lineAt(lines, j))
          ) &&
          !/^ {0,3}>/.test(lineAt(lines, j))
        ) {
          rows.push(splitRow(lineAt(lines, j)));
          j++;
        }
        const lastRow = tail && j === length;
        blocks.push({
          type: 'table',
          align: aligns,
          header: header.map((cell) => inline(cell, false)),
          rows: rows.map((row, r) => {
            const cells: AndesMarkdownCell[] = [];
            for (let c = 0; c < header.length; c++) {
              cells.push(
                inline(row[c] ?? '', lastRow && r === rows.length - 1),
              );
            }
            return cells;
          }),
          line: start,
          lineEnd: j,
        });
        i = j;
        continue;
      }
    }

    // Paragraph, or a setext heading.
    const text: string[] = [line.trimStart()];
    let j = i + 1;
    let setext: 1 | 2 | null = null;
    while (j < length) {
      const next = lineAt(lines, j);
      if (isBlank(next)) {
        break;
      }
      const underline = SETEXT.exec(next);
      if (underline) {
        setext = group(underline, 1).startsWith('=') ? 1 : 2;
        j++;
        break;
      }
      if (
        interrupts(next, containers) ||
        (context.inline.math && next.trimStart().startsWith('$$'))
      ) {
        break;
      }
      text.push(next.trimStart());
      j++;
    }
    const raw = text.join('\n');
    if (setext) {
      blocks.push(heading(setext, raw, inline(raw, false), start, j, context));
    } else {
      blocks.push({
        type: 'paragraph',
        children: inline(raw, tail && j === length),
        line: start,
        lineEnd: j,
      });
    }
    i = j;
  }
  return blocks;
}

function heading(
  level: 1 | 2 | 3 | 4 | 5 | 6,
  raw: string,
  children: AndesMarkdownInline[],
  start: number,
  end: number,
  context: Context,
): Draft {
  const text = inlineText(children).trim() || raw;
  const slug = andesSlugifyMarkdown(text);
  return {
    type: 'heading',
    level,
    id: context.slugger.unique(slug),
    slug,
    text,
    children,
    line: start,
    lineEnd: end,
  };
}

function parseList(
  lines: readonly string[],
  from: number,
  length: number,
  first: Marker,
  context: Context,
  tail: boolean,
  depth: number,
): { block: Draft; next: number } {
  const items: AndesMarkdownListItem[] = [];
  let loose = false;
  let i = from;

  while (i < length) {
    const marker = markerOf(lineAt(lines, i));
    if (
      !marker ||
      marker.ordered !== first.ordered ||
      marker.kind !== first.kind
    ) {
      break;
    }
    const itemLines: string[] = [marker.first];
    let pending: string[] = [];
    let j = i + 1;
    for (; j < length; j++) {
      const current = lineAt(lines, j);
      if (isBlank(current)) {
        // An item may start with one blank line at most.
        if (marker.empty && itemLines.length === 1 && itemLines[0] === '') {
          break;
        }
        pending.push('');
        continue;
      }
      if (indentOf(current) >= marker.contentIndent) {
        itemLines.push(...pending, current.slice(marker.contentIndent));
        pending = [];
        continue;
      }
      if (
        pending.length === 0 &&
        !isBlank(itemLines[itemLines.length - 1] ?? '') &&
        !interrupts(current, true) &&
        !markerOf(current)
      ) {
        itemLines.push(current.trimStart());
        continue;
      }
      break;
    }

    // A task item: `[ ]` or `[x]` at the start of its text.
    let checked: boolean | null = null;
    const task = TASK.exec(itemLines[0] ?? '');
    if (task && !marker.empty) {
      checked = task[1] !== ' ';
      itemLines[0] = lineAt(itemLines, 0).slice(group(task, 0).length);
    }

    const children = parseBlocks(
      itemLines,
      context,
      tail && j >= length,
      depth + 1,
    );
    const spread = children.some(
      (child, index) =>
        index > 0 && child.line > (children[index - 1]?.lineEnd ?? 0),
    );
    if (spread) {
      loose = true;
    }
    const firstChild = children[0];
    items.push({
      checked,
      text:
        firstChild?.type === 'paragraph' ? inlineText(firstChild.children) : '',
      children,
    });

    // The next item, if any, follows after the blank lines.
    i = j;
    if (pending.length > 0 && i < length) {
      const next = markerOf(lineAt(lines, i));
      if (next && next.ordered === first.ordered && next.kind === first.kind) {
        loose = true;
      }
    }
  }

  return {
    block: {
      type: 'list',
      ordered: first.ordered,
      start: first.ordered ? first.number : 1,
      tight: !loose,
      items,
      line: from,
      lineEnd: i,
    },
    next: i,
  };
}

/** A loop: an anchored expression would retry from every newline of a long run. */
function trimTrailingNewlines(text: string): string {
  let end = text.length;
  while (end > 0 && text[end - 1] === '\n') {
    end--;
  }
  return text.slice(0, end);
}

function normalise(source: string): string {
  let out = source;
  if (out.includes('\r')) {
    out = out.replace(/\r\n?/g, '\n');
  }
  if (out.includes('\u0000')) {
    out = out.replaceAll('\u0000', '\ufffd');
  }
  return out;
}

function optionsKey(options: AndesMarkdownParseOptions): string {
  return [
    options.autolink === false ? 0 : 1,
    options.streaming ? 1 : 0,
    options.math ? 1 : 0,
    (options.citations ?? []).join('\u0001'),
  ].join('|');
}

/** Visits every heading of `blocks`, in order, nested ones included. */
function eachHeading(
  blocks: readonly AndesMarkdownBlock[],
  visit: (id: string) => void,
): void {
  for (const block of blocks) {
    if (block.type === 'heading') {
      visit(block.id);
    } else if (block.type === 'blockquote') {
      eachHeading(block.children, visit);
    } else if (block.type === 'list') {
      for (const item of block.items) {
        eachHeading(item.children, visit);
      }
    }
  }
}

/** The ids of the citations or footnote markers of `blocks`, in the order they first appear. */
function markerIds(
  blocks: readonly AndesMarkdownBlock[],
  type: 'citation' | 'footnote',
): string[] {
  const seen = new Set<string>();
  const inlines = (nodes: readonly AndesMarkdownInline[]) => {
    for (const node of nodes) {
      if (node.type === type && 'id' in node) {
        seen.add(node.id);
      } else if (
        node.type === 'em' ||
        node.type === 'strong' ||
        node.type === 'del' ||
        node.type === 'link'
      ) {
        inlines(node.children);
      }
    }
  };
  const walk = (list: readonly AndesMarkdownBlock[]) => {
    for (const block of list) {
      switch (block.type) {
        case 'heading':
        case 'paragraph':
          inlines(block.children);
          break;
        case 'blockquote':
          walk(block.children);
          break;
        case 'list':
          block.items.forEach((item) => walk(item.children));
          break;
        case 'table':
          block.header.forEach(inlines);
          block.rows.forEach((row) => row.forEach(inlines));
          break;
        default:
          break;
      }
    }
  };
  walk(blocks);
  return [...seen];
}

/** The citation ids of a document in the order they first appear. */
export function andesCollectMarkdownCitations(
  blocks: readonly AndesMarkdownBlock[],
): string[] {
  return markerIds(blocks, 'citation');
}

/**
 * The notes a document points at, in the order of their first marker: note 1 is the first. A
 * note that only another note points at is numbered after the ones the text itself points at.
 */
export function orderFootnotes(
  blocks: readonly AndesMarkdownBlock[],
  footnotes: readonly AndesMarkdownFootnote[],
): AndesMarkdownFootnote[] {
  const byId = new Map(footnotes.map((note) => [note.id, note]));
  const ids = new Set(markerIds(blocks, 'footnote'));
  const ordered: AndesMarkdownFootnote[] = [];
  // A set visits what is added while it is being read, and never twice.
  for (const id of ids) {
    const note = byId.get(id);
    if (note) {
      ordered.push(note);
      markerIds(note.children, 'footnote').forEach((inner) => ids.add(inner));
    }
  }
  return ordered;
}

function inlineOptions(options: AndesMarkdownParseOptions): InlineOptions {
  return {
    citations: new Set(options.citations ?? []),
    autolink: options.autolink !== false,
    streaming: options.streaming === true,
    math: options.math === true,
  };
}

/** A first pass over the blocks, only when the text can hold a definition. */
function collectDefinitions(
  lines: readonly string[],
  options: AndesMarkdownParseOptions,
): Definitions {
  const collect: Definitions = { references: new Map(), footnotes: new Map() };
  if (lines.some((line) => line.includes(']:'))) {
    const inline = inlineOptions(options);
    const slugger = new Slugger();
    parseBlocks(lines, { inline, settled: inline, slugger, collect }, false, 0);
  }
  return collect;
}

/**
 * Parses Markdown into a tree of blocks and inline nodes. Pass the document returned for a
 * shorter text as `previous` to parse a growing text (a stream) without redoing the blocks that
 * are already closed: those keep the same objects, so a renderer can skip them.
 */
export function andesParseMarkdown(
  source: string,
  options: AndesMarkdownParseOptions = {},
  previous?: AndesMarkdownDocument,
): AndesMarkdownDocument {
  const text = normalise(source);
  const slugger = new Slugger();
  let kept: readonly AndesMarkdownBlock[] = [];
  let firstLine = 0;

  const lines = text.split('\n').map(expandIndent);
  const defined = collectDefinitions(lines, options);
  // A definition can change how any block reads, so a new one redoes the whole document.
  const key = `${optionsKey(options)}|${JSON.stringify([
    [...defined.references],
    [...defined.footnotes.keys()],
  ])}`;

  if (
    previous &&
    previous.optionsKey === key &&
    previous.blocks.length > 1 &&
    text.startsWith(previous.source)
  ) {
    kept = previous.blocks.slice(0, -1);
    firstLine = previous.blocks[previous.blocks.length - 1]?.line ?? 0;
    eachHeading(kept, (id) => slugger.seed(id));
  }

  const inline: InlineOptions = {
    ...inlineOptions(options),
    references: defined.references,
    footnotes: new Set(defined.footnotes.keys()),
  };
  const context: Context = {
    inline,
    settled: { ...inline, streaming: false },
    slugger,
  };
  const fresh = parseBlocks(lines.slice(firstLine), context, true, 0).map(
    (block): AndesMarkdownBlock =>
      firstLine === 0
        ? block
        : {
            ...block,
            line: block.line + firstLine,
            lineEnd: block.lineEnd + firstLine,
          },
  );
  const footnotes = [...defined.footnotes].map(([id, body]) => ({
    id,
    children: parseBlocks(body, context, false, 1),
  }));
  return {
    blocks: [...kept, ...fresh],
    footnotes,
    source: text,
    optionsKey: key,
  };
}

/** Parses a single run of inline Markdown (no blocks): what `display="inline"` renders. */
export function andesParseMarkdownInline(
  source: string,
  options: AndesMarkdownParseOptions = {},
): AndesMarkdownInline[] {
  return parseInline(
    trimTrailingNewlines(normalise(source)),
    inlineOptions(options),
  );
}
