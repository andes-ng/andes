import type { AndesMarkdownInline } from './markdown-types';
import { andesSanitizeMarkdownUrl } from './markdown-url';

/*
 * The inline half of the Markdown parser: emphasis, strong, strikethrough, code spans, links,
 * images, autolinks, citations, escapes and character references. Raw HTML is not a feature: a
 * `<` that does not open an autolink is plain text, and text is only ever written to the page
 * as text. Internal; the public entry points are in `markdown-parser.ts`.
 */

export interface InlineOptions {
  readonly citations: ReadonlySet<string>;
  readonly autolink: boolean;
  readonly streaming: boolean;
  /** Link reference definitions of the document, by normalised label. */
  readonly references?: ReadonlyMap<string, LinkReference>;
  /** Ids that have a footnote definition. */
  readonly footnotes?: ReadonlySet<string>;
  readonly math?: boolean;
}

export interface LinkReference {
  readonly href: string;
  readonly title: string | null;
}

/** Labels match without regard to case or to how their spaces are written. */
export function normalizeLabel(label: string): string {
  return label.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** A run of `*`, `_` or `~` waiting for a partner. */
interface Delimiter {
  readonly delim: true;
  readonly ch: '*' | '_' | '~';
  count: number;
  readonly original: number;
  readonly canOpen: boolean;
  readonly canClose: boolean;
}

type Item = AndesMarkdownInline | Delimiter;

const ESCAPABLE = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const MAX_DEPTH = 12;

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
  reg: '®',
  trade: '™',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  bull: '•',
  middot: '·',
  times: '×',
  rarr: '→',
  larr: '←',
  deg: '°',
  euro: '€',
  pound: '£',
  yen: '¥',
  sect: '§',
};

const ENTITY =
  /&(?:#[xX]([0-9a-fA-F]{1,6})|#([0-9]{1,7})|([A-Za-z][A-Za-z0-9]{1,31}));/y;
const WHITESPACE = /^\s$/u;
const PUNCTUATION = /^[\p{P}\p{S}]$/u;

function fromCodePoint(code: number): string {
  const valid =
    code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
  return valid ? String.fromCodePoint(code) : '\ufffd';
}

/** Reads a character reference at `index`; `null` when there is none (or it is unknown). */
function entityAt(
  source: string,
  index: number,
): { text: string; length: number } | null {
  ENTITY.lastIndex = index;
  const match = ENTITY.exec(source);
  if (!match) {
    return null;
  }
  let text: string | undefined;
  if (match[1] !== undefined) {
    text = fromCodePoint(parseInt(match[1], 16));
  } else if (match[2] !== undefined) {
    text = fromCodePoint(parseInt(match[2], 10));
  } else {
    text = NAMED_ENTITIES[(match[3] ?? '').toLowerCase()];
  }
  return text === undefined ? null : { text, length: match[0].length };
}

/** Resolves backslash escapes and character references of a link destination or title. */
function unescape(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const ch = value.charAt(i);
    if (
      ch === '\\' &&
      i + 1 < value.length &&
      ESCAPABLE.includes(value.charAt(i + 1))
    ) {
      out += value.charAt(i + 1);
      i++;
    } else if (ch === '&') {
      const entity = entityAt(value, i);
      if (entity) {
        out += entity.text;
        i += entity.length - 1;
      } else {
        out += ch;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

/** The text of a list of inline nodes, without any markup. */
export function inlineText(nodes: readonly AndesMarkdownInline[]): string {
  let out = '';
  for (const node of nodes) {
    switch (node.type) {
      case 'text':
      case 'code':
      case 'math':
        out += node.value;
        break;
      case 'em':
      case 'strong':
      case 'del':
      case 'link':
        out += inlineText(node.children);
        break;
      case 'image':
        out += node.alt;
        break;
      case 'break':
      case 'softbreak':
        out += ' ';
        break;
      case 'citation':
      case 'footnote':
        break;
    }
  }
  return out;
}

function trimEndSpaces(value: string): { value: string; trimmed: number } {
  let end = value.length;
  while (end > 0 && value[end - 1] === ' ') {
    end--;
  }
  return { value: value.slice(0, end), trimmed: value.length - end };
}

function isDelimiter(item: Item): item is Delimiter {
  return (item as Delimiter).delim === true;
}

/** Where the `]` that closes the `[` before `start` is, or -1. Skips escapes and code spans. */
function findBracketEnd(source: string, start: number, budget: Budget): number {
  let depth = 1;
  for (let k = start; k < source.length; k++) {
    if (++budget.used > budget.limit) {
      return -1;
    }
    const c = source[k];
    if (c === '\\') {
      k++;
    } else if (c === '`') {
      let run = 1;
      while (source[k + run] === '`') {
        run++;
      }
      const close = findBacktickRun(source, k + run, run, budget);
      k = close < 0 ? k + run - 1 : close + run - 1;
    } else if (c === '[') {
      depth++;
    } else if (c === ']') {
      depth--;
      if (depth === 0) {
        return k;
      }
    }
  }
  return -1;
}

interface Budget {
  used: number;
  readonly limit: number;
  /** Per backtick run length: the position from which no closing run exists. */
  readonly noBacktickClose: Map<number, number>;
}

/** The index of the next run of exactly `length` backticks at or after `from`, or -1. */
function findBacktickRun(
  source: string,
  from: number,
  length: number,
  budget: Budget,
): number {
  const known = budget.noBacktickClose.get(length);
  if (known !== undefined && from >= known) {
    return -1;
  }
  let k = source.indexOf('`', from);
  while (k >= 0) {
    let run = 1;
    while (source[k + run] === '`') {
      run++;
    }
    if (run === length) {
      return k;
    }
    k = source.indexOf('`', k + run);
  }
  budget.noBacktickClose.set(length, from);
  return -1;
}

interface Destination {
  readonly href: string;
  readonly title: string | null;
  /** Index just after the closing parenthesis. */
  readonly end: number;
}

/**
 * Reads `(destination "title")` starting at the `(` at `open`. `'incomplete'` when the text ends
 * before the closing parenthesis (a stream still arriving), `null` when it is not a destination.
 */
function parseDestination(
  source: string,
  open: number,
): Destination | 'incomplete' | null {
  let k = open + 1;
  const skipSpace = () => {
    while (k < source.length && /[ \t\n]/.test(source.charAt(k))) {
      k++;
    }
  };
  skipSpace();
  let href: string;
  if (source[k] === '<') {
    k++;
    const startHref = k;
    while (k < source.length && source[k] !== '>' && source[k] !== '\n') {
      if (source[k] === '\\') {
        k++;
      }
      k++;
    }
    if (k >= source.length) {
      return 'incomplete';
    }
    if (source[k] !== '>') {
      return null;
    }
    href = source.slice(startHref, k);
    k++;
  } else {
    let depth = 0;
    const startHref = k;
    while (k < source.length) {
      const c = source.charAt(k);
      if (c === '\\') {
        k += 2;
        continue;
      }
      if (c === ' ' || c === '\n' || c === '\t' || c.charCodeAt(0) < 0x20) {
        break;
      }
      if (c === '(') {
        depth++;
      } else if (c === ')') {
        if (depth === 0) {
          break;
        }
        depth--;
      }
      k++;
    }
    href = source.slice(startHref, Math.min(k, source.length));
    if (depth !== 0) {
      return k >= source.length ? 'incomplete' : null;
    }
  }
  skipSpace();
  let title: string | null = null;
  const quote = source[k];
  if (quote === '"' || quote === "'" || quote === '(') {
    const closer = quote === '(' ? ')' : quote;
    let t = k + 1;
    const startTitle = t;
    while (t < source.length && source[t] !== closer) {
      if (source[t] === '\\') {
        t++;
      }
      t++;
    }
    if (t >= source.length) {
      return 'incomplete';
    }
    title = unescape(source.slice(startTitle, t));
    k = t + 1;
    skipSpace();
  }
  if (k >= source.length) {
    return 'incomplete';
  }
  if (source[k] !== ')') {
    return null;
  }
  return { href: unescape(href), title, end: k + 1 };
}

/** Extracts a trailing run of punctuation that a bare address does not include. */
function trimAutolink(match: string): string {
  let end = match.length;
  for (;;) {
    const last = match[end - 1];
    if (last !== undefined && '?!.,:*_~\'"'.includes(last)) {
      end--;
    } else if (last === ')') {
      let open = 0;
      let close = 0;
      for (let i = 0; i < end; i++) {
        if (match[i] === '(') {
          open++;
        } else if (match[i] === ')') {
          close++;
        }
      }
      if (close > open) {
        end--;
      } else {
        break;
      }
    } else if (last === ';') {
      // A trailing `&amp;`-like reference is not part of the address.
      const amp = match.lastIndexOf('&', end - 1);
      if (amp >= 0 && /^&[A-Za-z0-9]+;$/.test(match.slice(amp, end))) {
        end = amp;
      } else {
        end--;
      }
    } else {
      break;
    }
  }
  return match.slice(0, end);
}

const AUTOLINK =
  /(?<![\w@./:-])(?:https?:\/\/|www\.)[^\s<]+|(?<![\w.+-])[A-Za-z0-9._+-]{1,64}@[A-Za-z0-9-]{1,63}\.[A-Za-z0-9.-]{0,190}[A-Za-z0-9-]/g;

/** Turns bare web and email addresses in a text node into link nodes. */
function autolinkText(value: string): AndesMarkdownInline[] {
  const out: AndesMarkdownInline[] = [];
  let last = 0;
  AUTOLINK.lastIndex = 0;
  for (let match = AUTOLINK.exec(value); match; match = AUTOLINK.exec(value)) {
    let text = match[0];
    const isEmail = !/^(?:https?:\/\/|www\.)/i.test(text);
    if (!isEmail) {
      text = trimAutolink(text);
    } else if (text.endsWith('.') || text.endsWith('-')) {
      text = text.replace(/[.-]+$/, '');
    }
    if (text.length === 0) {
      continue;
    }
    let href = isEmail
      ? `mailto:${text}`
      : text.toLowerCase().startsWith('www.')
        ? `http://${text}`
        : text;
    href = andesSanitizeMarkdownUrl(href, 'link') ?? '';
    if (!href || (!isEmail && !text.includes('.') && !text.includes('/'))) {
      continue;
    }
    if (match.index > last) {
      out.push({ type: 'text', value: value.slice(last, match.index) });
    }
    out.push({
      type: 'link',
      href,
      title: null,
      auto: true,
      children: [{ type: 'text', value: text }],
    });
    last = match.index + text.length;
    AUTOLINK.lastIndex = last;
  }
  if (last < value.length) {
    out.push({ type: 'text', value: value.slice(last) });
  }
  return out;
}

function applyAutolinks(
  nodes: readonly AndesMarkdownInline[],
): AndesMarkdownInline[] {
  const out: AndesMarkdownInline[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      out.push(...autolinkText(node.value));
    } else if (
      node.type === 'em' ||
      node.type === 'strong' ||
      node.type === 'del'
    ) {
      out.push({ ...node, children: applyAutolinks(node.children) });
    } else {
      out.push(node);
    }
  }
  return out;
}

function mergeText(
  nodes: readonly AndesMarkdownInline[],
): AndesMarkdownInline[] {
  const out: AndesMarkdownInline[] = [];
  for (const node of nodes) {
    const previous = out[out.length - 1];
    if (node.type === 'text') {
      if (node.value === '') {
        continue;
      }
      if (previous?.type === 'text') {
        out[out.length - 1] = {
          type: 'text',
          value: previous.value + node.value,
        };
        continue;
      }
    }
    out.push(node);
  }
  return out;
}

/** Pairs up the delimiter runs of `items` into emphasis, strong and strikethrough nodes. */
function resolveEmphasis(
  items: Item[],
  streaming: boolean,
): AndesMarkdownInline[] {
  const plain = (from: number, to: number): AndesMarkdownInline[] => {
    const nodes: AndesMarkdownInline[] = [];
    for (let k = from; k < to; k++) {
      const item = items[k];
      if (!item) {
        continue;
      }
      if (isDelimiter(item)) {
        if (item.count > 0) {
          nodes.push({ type: 'text', value: item.ch.repeat(item.count) });
        }
      } else {
        nodes.push(item);
      }
    }
    return nodes;
  };

  for (let ci = 0; ci < items.length; ci++) {
    const closer = items[ci];
    if (
      !closer ||
      !isDelimiter(closer) ||
      !closer.canClose ||
      closer.count === 0
    ) {
      continue;
    }
    let oi = ci - 1;
    let opener: Delimiter | null = null;
    for (; oi >= 0; oi--) {
      const candidate = items[oi];
      if (
        !candidate ||
        !isDelimiter(candidate) ||
        candidate.ch !== closer.ch ||
        !candidate.canOpen ||
        candidate.count === 0
      ) {
        continue;
      }
      if (closer.ch === '~') {
        if (candidate.count === closer.count) {
          opener = candidate;
          break;
        }
        continue;
      }
      const bothWays = candidate.canClose || closer.canOpen;
      if (
        bothWays &&
        (candidate.original + closer.original) % 3 === 0 &&
        !(candidate.original % 3 === 0 && closer.original % 3 === 0)
      ) {
        continue;
      }
      opener = candidate;
      break;
    }
    if (!opener) {
      continue;
    }
    const strong = closer.ch !== '~' && opener.count >= 2 && closer.count >= 2;
    const use = closer.ch === '~' ? closer.count : strong ? 2 : 1;
    const children = mergeText(plain(oi + 1, ci));
    const node: AndesMarkdownInline =
      closer.ch === '~'
        ? { type: 'del', children }
        : { type: strong ? 'strong' : 'em', children };
    opener.count -= use;
    closer.count -= use;
    items.splice(oi + 1, ci - oi - 1, node);
    ci = oi + 1; // the node, so the loop moves on to the closer again
  }

  if (streaming) {
    // An opener still waiting at the end of a stream wraps the rest of the text.
    for (let oi = items.length - 1; oi >= 0; oi--) {
      const opener = items[oi];
      if (
        !opener ||
        !isDelimiter(opener) ||
        !opener.canOpen ||
        opener.count === 0
      ) {
        continue;
      }
      const rest = mergeText(plain(oi + 1, items.length));
      if (rest.length === 0) {
        continue;
      }
      const use = opener.ch === '~' ? opener.count : opener.count >= 2 ? 2 : 1;
      opener.count -= use;
      const node: AndesMarkdownInline =
        opener.ch === '~'
          ? { type: 'del', children: rest }
          : { type: use === 2 ? 'strong' : 'em', children: rest };
      items.splice(oi + 1, items.length - oi - 1, node);
    }
  }
  return mergeText(plain(0, items.length));
}

interface State {
  readonly options: InlineOptions;
  readonly budget: Budget;
  readonly source: string;
}

function parseRange(
  state: State,
  inLink: boolean,
  depth: number,
): AndesMarkdownInline[] {
  const { source, options, budget } = state;
  const items: Item[] = [];
  let text = '';
  const flush = () => {
    if (text) {
      items.push({ type: 'text', value: text });
      text = '';
    }
  };

  let i = 0;
  while (i < source.length) {
    const ch = source[i];

    if (ch === '\\') {
      const next = source[i + 1];
      if (next === '\n') {
        flush();
        items.push({ type: 'break' });
        i += 2;
        while (source[i] === ' ') {
          i++;
        }
      } else if (next !== undefined && ESCAPABLE.includes(next)) {
        text += next;
        i += 2;
      } else {
        text += ch;
        i++;
      }
      continue;
    }

    if (ch === '\n') {
      const trimmed = trimEndSpaces(text);
      const hard = trimmed.trimmed >= 2;
      text = trimmed.value;
      flush();
      items.push({ type: hard ? 'break' : 'softbreak' });
      i++;
      while (source[i] === ' ') {
        i++;
      }
      continue;
    }

    if (ch === '`') {
      let run = 1;
      while (source[i + run] === '`') {
        run++;
      }
      const close = findBacktickRun(source, i + run, run, budget);
      if (close < 0) {
        if (options.streaming && i + run < source.length) {
          const rest = source.slice(i + run).replace(/\n/g, ' ');
          flush();
          items.push({ type: 'code', value: rest.trim() });
          i = source.length;
        } else {
          text += '`'.repeat(run);
          i += run;
        }
        continue;
      }
      let value = source.slice(i + run, close).replace(/\n/g, ' ');
      if (
        value.length > 2 &&
        value.startsWith(' ') &&
        value.endsWith(' ') &&
        value.trim() !== ''
      ) {
        value = value.slice(1, -1);
      }
      flush();
      items.push({ type: 'code', value });
      i = close + run;
      continue;
    }

    if (ch === '*' || ch === '_' || ch === '~') {
      let run = 1;
      while (source[i + run] === ch) {
        run++;
      }
      if (ch === '~' && run > 2) {
        text += ch.repeat(run);
        i += run;
        continue;
      }
      const before = i > 0 ? source.charAt(i - 1) : ' ';
      const after = i + run < source.length ? source.charAt(i + run) : ' ';
      const wsBefore = WHITESPACE.test(before);
      const wsAfter = WHITESPACE.test(after);
      const punctBefore = PUNCTUATION.test(before);
      const punctAfter = PUNCTUATION.test(after);
      const left = !wsAfter && (!punctAfter || wsBefore || punctBefore);
      const right = !wsBefore && (!punctBefore || wsAfter || punctAfter);
      const canOpen = ch === '_' ? left && (!right || punctBefore) : left;
      const canClose = ch === '_' ? right && (!left || punctAfter) : right;
      flush();
      items.push({
        delim: true,
        ch,
        count: run,
        original: run,
        canOpen,
        canClose,
      });
      i += run;
      continue;
    }

    if (ch === '!' && source[i + 1] === '[') {
      const image = readLink(state, i + 1, true, depth);
      if (image) {
        flush();
        items.push(...image.nodes);
        i = image.end;
        continue;
      }
      text += ch;
      i++;
      continue;
    }

    if (ch === '[' && source[i + 1] === '^') {
      const close = source.indexOf(']', i + 2);
      const id = close > 0 ? source.slice(i + 2, close) : '';
      if (id && options.footnotes?.has(id)) {
        flush();
        items.push({ type: 'footnote', id });
        i = close + 1;
        continue;
      }
    }

    if (ch === '$' && options.math) {
      const formula = readMath(source, i);
      if (formula) {
        flush();
        items.push({ type: 'math', value: formula.value });
        i = formula.end;
        continue;
      }
    }

    if (ch === '[') {
      const link = readLink(state, i, false, depth, inLink);
      if (link) {
        flush();
        items.push(...link.nodes);
        i = link.end;
        continue;
      }
      text += ch;
      i++;
      continue;
    }

    if (ch === '【') {
      const close = source.indexOf('】', i + 1);
      const id = close > 0 ? source.slice(i + 1, close) : '';
      if (id && options.citations.has(id)) {
        flush();
        items.push({ type: 'citation', id });
        i = close + 1;
        continue;
      }
      text += ch;
      i++;
      continue;
    }

    if (ch === '<' && !inLink) {
      const close = source.indexOf('>', i + 1);
      if (close > 0 && close - i < 2048) {
        const inner = source.slice(i + 1, close);
        const auto = autolinkInner(inner);
        if (auto) {
          flush();
          items.push(auto);
          i = close + 1;
          continue;
        }
      }
      text += ch;
      i++;
      continue;
    }

    if (ch === '&') {
      const entity = entityAt(source, i);
      if (entity) {
        text += entity.text;
        i += entity.length;
        continue;
      }
    }

    text += ch;
    i++;
  }
  flush();

  const nodes = resolveEmphasis(items, options.streaming);
  return options.autolink && !inLink ? mergeText(applyAutolinks(nodes)) : nodes;
}

/** `<https://example.com>` and `<me@example.com>`: the only angle-bracket syntax there is. */
function autolinkInner(inner: string): AndesMarkdownInline | null {
  if (inner.length === 0 || /[\s<>]/.test(inner)) {
    return null;
  }
  const isEmail =
    /^[A-Za-z0-9._+-]{1,64}@[A-Za-z0-9-]{1,63}\.[A-Za-z0-9.-]{0,190}[A-Za-z0-9-]$/.test(
      inner,
    );
  if (!isEmail && !/^[A-Za-z][A-Za-z0-9+.-]{1,31}:/.test(inner)) {
    return null;
  }
  const href = andesSanitizeMarkdownUrl(
    isEmail ? `mailto:${inner}` : inner,
    'link',
  );
  if (!href) {
    return null;
  }
  return {
    type: 'link',
    href,
    title: null,
    auto: true,
    children: [{ type: 'text', value: inner }],
  };
}

/**
 * A formula between `$` or `$$` on one line. The content may not start or end with a space, and
 * no digit may follow the closing mark, so "$5 and $6" stays a pair of prices.
 */
function readMath(
  source: string,
  open: number,
): { value: string; end: number } | null {
  const mark = source.startsWith('$$', open) ? '$$' : '$';
  const from = open + mark.length;
  for (let k = from; k < source.length && source[k] !== '\n'; k++) {
    if (source[k] === '\\') {
      k++;
    } else if (source.startsWith(mark, k)) {
      const value = source.slice(from, k);
      const end = k + mark.length;
      const tight = value !== '' && value === value.trim();
      return tight && !/\d/.test(source.charAt(end)) ? { value, end } : null;
    }
  }
  return null;
}

/**
 * Reads a link, an image or a citation whose `[` is at `open`. Unsafe destinations give the
 * label as plain content, so a refused link never leaves a trace of its address.
 */
function readLink(
  state: State,
  open: number,
  image: boolean,
  depth: number,
  inLink = false,
): { nodes: AndesMarkdownInline[]; end: number } | null {
  const { source, options, budget } = state;
  const close = findBracketEnd(source, open + 1, budget);
  if (close < 0) {
    return null;
  }
  const label = source.slice(open + 1, close);

  if (source[close + 1] === '(' && (image || !inLink) && depth < MAX_DEPTH) {
    const destination = parseDestination(source, close + 1);
    if (destination === 'incomplete') {
      if (options.streaming) {
        // Show the label, hide the address that is still being typed.
        const inner = parseLabel(state, label, image, depth);
        return {
          nodes: image ? [] : inner,
          end: source.length,
        };
      }
      return null;
    }
    if (destination) {
      const inner = parseLabel(state, label, image, depth);
      return {
        nodes: linkNodes(inner, destination, image),
        end: destination.end,
      };
    }
  }

  const referenced = (
    key: string,
    end: number,
  ): { nodes: AndesMarkdownInline[]; end: number } | null => {
    const reference = options.references?.get(normalizeLabel(key));
    if (!reference || (!image && inLink)) {
      return null;
    }
    const inner = parseLabel(state, label, image, depth);
    return {
      nodes: linkNodes(inner, reference, image),
      end,
    };
  };

  if (source[close + 1] === '[') {
    const second = source.indexOf(']', close + 2);
    if (second >= 0) {
      const full = referenced(
        source.slice(close + 2, second) || label,
        second + 1,
      );
      if (full) {
        return full;
      }
    }
  }

  if (
    !image &&
    options.citations.has(label) &&
    source[close + 1] !== '(' &&
    source[close + 1] !== ':'
  ) {
    return { nodes: [{ type: 'citation', id: label }], end: close + 1 };
  }
  return source[close + 1] === '(' ? null : referenced(label, close + 1);
}

/** The nodes of a link or image; a refused address leaves only the label. */
function linkNodes(
  inner: AndesMarkdownInline[],
  target: LinkReference,
  image: boolean,
): AndesMarkdownInline[] {
  if (image) {
    const alt = inlineText(inner);
    const src = andesSanitizeMarkdownUrl(target.href, 'image');
    if (src) {
      return [{ type: 'image', src, alt, title: target.title }];
    }
    return alt ? [{ type: 'text', value: alt }] : [];
  }
  const href = andesSanitizeMarkdownUrl(target.href, 'link');
  return href
    ? [
        {
          type: 'link',
          href,
          title: target.title,
          auto: false,
          children: inner,
        },
      ]
    : inner;
}

function parseLabel(
  state: State,
  label: string,
  image: boolean,
  depth: number,
): AndesMarkdownInline[] {
  const inner: State = { ...state, source: label };
  return parseRange(inner, !image, depth + 1);
}

/** Parses the inline markup of `source` (one paragraph, heading or table cell). */
export function parseInline(
  source: string,
  options: InlineOptions,
): AndesMarkdownInline[] {
  const budget: Budget = {
    used: 0,
    limit: 40 * source.length + 4000,
    noBacktickClose: new Map(),
  };
  return parseRange({ options, budget, source }, false, 0);
}
