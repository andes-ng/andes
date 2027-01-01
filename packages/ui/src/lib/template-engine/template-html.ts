import { present } from './present'; /*
 * Small HTML helpers that need no DOM (they run on a server too): a tag scanner, an HTML to plain
 * text converter for email alternatives, a style inliner and an attribute rewriter.
 */

export interface AndesTemplateHtmlAttribute {
  name: string;
  value: string | null;
  quote: '"' | "'" | '';
}

export interface AndesTemplateHtmlTag {
  /** Lower-case tag name. */
  name: string;
  closing: boolean;
  selfClosing: boolean;
  attributes: AndesTemplateHtmlAttribute[];
  start: number;
  /** Offset just after `>`. */
  end: number;
}

const isSpace = (ch: string | undefined) =>
  ch === ' ' || ch === '\n' || ch === '\t' || ch === '\r' || ch === '\f';

/** Drops the spaces and tabs at the end (not line breaks). */
function trimSpacesEnd(text: string): string {
  let end = text.length;
  while (end > 0 && (text[end - 1] === ' ' || text[end - 1] === '\t')) {
    end--;
  }
  return text.slice(0, end);
}

const isLetter = (ch: string | undefined) =>
  ch !== undefined && ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z'));

/** Reads the tag that starts at `start` (a `<`), or `null` when it is not a tag. */
export function andesScanHtmlTag(
  html: string,
  start: number,
): AndesTemplateHtmlTag | null {
  let i = start + 1;
  const closing = html[i] === '/';
  if (closing) {
    i++;
  }
  if (!isLetter(html[i])) {
    return null;
  }
  let name = '';
  while (
    i < html.length &&
    !isSpace(html[i]) &&
    html[i] !== '>' &&
    html[i] !== '/'
  ) {
    name += html[i];
    i++;
  }
  const attributes: AndesTemplateHtmlAttribute[] = [];
  let selfClosing = false;
  while (i < html.length) {
    while (isSpace(html[i])) {
      i++;
    }
    const ch = html[i];
    if (ch === undefined) {
      return null;
    }
    if (ch === '>') {
      return {
        name: name.toLowerCase(),
        closing,
        selfClosing,
        attributes,
        start,
        end: i + 1,
      };
    }
    if (ch === '/') {
      selfClosing = html[i + 1] === '>';
      i++;
      continue;
    }
    let attrName = '';
    while (
      i < html.length &&
      !isSpace(html[i]) &&
      html[i] !== '=' &&
      html[i] !== '>' &&
      !(html[i] === '/' && html[i + 1] === '>')
    ) {
      attrName += html[i];
      i++;
    }
    while (isSpace(html[i])) {
      i++;
    }
    if (html[i] !== '=') {
      attributes.push({ name: attrName.toLowerCase(), value: null, quote: '' });
      continue;
    }
    i++;
    while (isSpace(html[i])) {
      i++;
    }
    const quote =
      html[i] === '"' || html[i] === "'" ? (html[i] as '"' | "'") : '';
    let value = '';
    if (quote) {
      i++;
      while (i < html.length && html[i] !== quote) {
        value += html[i];
        i++;
      }
      i++;
    } else {
      while (i < html.length && !isSpace(html[i]) && html[i] !== '>') {
        value += html[i];
        i++;
      }
    }
    attributes.push({ name: attrName.toLowerCase(), value, quote });
  }
  return null;
}

/** Writes a tag back from its parts. */
export function printHtmlTag(tag: AndesTemplateHtmlTag): string {
  if (tag.closing) {
    return `</${tag.name}>`;
  }
  const attributes = tag.attributes
    .map((attr) =>
      attr.value === null
        ? ` ${attr.name}`
        : ` ${attr.name}="${attr.value.split('"').join('&quot;')}"`,
    )
    .join('');
  return `<${tag.name}${attributes}${tag.selfClosing ? ' /' : ''}>`;
}

export function getHtmlAttribute(
  tag: AndesTemplateHtmlTag,
  name: string,
): string | null {
  return tag.attributes.find((attr) => attr.name === name)?.value ?? null;
}

export function setHtmlAttribute(
  tag: AndesTemplateHtmlTag,
  name: string,
  value: string,
): void {
  const existing = tag.attributes.find((attr) => attr.name === name);
  if (existing) {
    existing.value = value;
  } else {
    tag.attributes.push({ name, value, quote: '"' });
  }
}

/**
 * Calls `rewrite` for every opening tag; what it returns replaces the tag (`undefined` keeps it).
 * Comments, and the content of `script` and `style`, are copied untouched.
 */
export function andesRewriteHtmlTags(
  html: string,
  rewrite: (tag: AndesTemplateHtmlTag) => string | undefined,
): string {
  let out = '';
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      out += html.slice(i);
      break;
    }
    out += html.slice(i, lt);
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      const stop = end < 0 ? html.length : end + 3;
      out += html.slice(lt, stop);
      i = stop;
      continue;
    }
    const tag = andesScanHtmlTag(html, lt);
    if (!tag) {
      out += '<';
      i = lt + 1;
      continue;
    }
    const raw = html.slice(lt, tag.end);
    out += tag.closing ? raw : (rewrite(tag) ?? raw);
    i = tag.end;
    if (!tag.closing && (tag.name === 'script' || tag.name === 'style')) {
      const close = html.toLowerCase().indexOf(`</${tag.name}`, i);
      const stop = close < 0 ? html.length : close;
      out += html.slice(i, stop);
      i = stop;
    }
  }
  return out;
}

/* ------------------------------------------------------------------------------------- entities */

const NAMED_ENTITIES: Record<string, string> = {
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
  euro: '€',
  laquo: '«',
  raquo: '»',
  middot: '·',
  bull: '•',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  zwnj: '‌',
};

/** Decodes the named entities above and every numeric one. */
export function andesDecodeHtmlEntities(text: string): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const amp = text.indexOf('&', i);
    if (amp < 0) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, amp);
    const semi = text.indexOf(';', amp);
    if (semi < 0 || semi - amp > 10) {
      out += '&';
      i = amp + 1;
      continue;
    }
    const name = text.slice(amp + 1, semi);
    let decoded: string | undefined;
    if (name.startsWith('#x') || name.startsWith('#X')) {
      const code = Number.parseInt(name.slice(2), 16);
      decoded =
        Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : undefined;
    } else if (name.startsWith('#')) {
      const code = Number.parseInt(name.slice(1), 10);
      decoded =
        Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : undefined;
    } else {
      decoded = NAMED_ENTITIES[name];
    }
    if (decoded === undefined) {
      out += '&';
      i = amp + 1;
    } else {
      out += decoded;
      i = semi + 1;
    }
  }
  return out;
}

/* -------------------------------------------------------------------------------- HTML to text */

export interface AndesTemplateHtmlToTextOptions {
  /** Write a link as `text (url)`. Default true. */
  linkUrls?: boolean | undefined;
  /** Write images as their `alt` text in brackets. Default true. */
  imageAlt?: boolean | undefined;
}

const BLOCK_TAGS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'center',
  'dd',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'header',
  'main',
  'nav',
  'section',
  'table',
  'tbody',
  'thead',
  'tfoot',
  'tr',
  'ul',
  'ol',
  'pre',
]);
const PARAGRAPH_TAGS = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'table',
  'ul',
  'ol',
  'hr',
]);
const SKIP_TAGS = new Set([
  'head',
  'script',
  'style',
  'template',
  'noscript',
  'title',
]);
const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

function isHidden(tag: AndesTemplateHtmlTag): boolean {
  if (tag.attributes.some((attr) => attr.name === 'hidden')) {
    return true;
  }
  if (getHtmlAttribute(tag, 'aria-hidden') === 'true') {
    return true;
  }
  const style = (getHtmlAttribute(tag, 'style') ?? '')
    .toLowerCase()
    .split(' ')
    .join('');
  return style.includes('display:none') || style.includes('mso-hide:all');
}

/**
 * Readable plain text from HTML, for the text part of an email or a push body: paragraphs and
 * headings on their own lines, list items with a dash or a number, table cells spaced on one line,
 * links as `text (url)`, images as their alt text, and hidden or script content left out.
 */
export function andesHtmlToText(
  html: string,
  options: AndesTemplateHtmlToTextOptions = {},
): string {
  const linkUrls = options.linkUrls !== false;
  const imageAlt = options.imageAlt !== false;
  let out = '';
  let pending = '';
  const lists: { ordered: boolean; count: number }[] = [];
  const links: { href: string; startLength: number }[] = [];
  let skipName = '';
  let skipDepth = 0;
  let pre = 0;
  let cellInRow = 0;

  const flushText = () => {
    if (!pending) {
      return;
    }
    let textValue = andesDecodeHtmlEntities(pending);
    if (!pre) {
      let collapsed = '';
      let space = false;
      for (const ch of textValue) {
        if (isSpace(ch)) {
          space = true;
        } else {
          if (space && collapsed) {
            collapsed += ' ';
          } else if (
            space &&
            !collapsed &&
            out &&
            !out.endsWith('\n') &&
            !out.endsWith(' ')
          ) {
            collapsed += ' ';
          }
          space = false;
          collapsed += ch;
        }
      }
      if (
        space &&
        (collapsed || (out && !out.endsWith('\n') && !out.endsWith(' ')))
      ) {
        collapsed += ' ';
      }
      textValue = collapsed;
    }
    out += textValue.split(' ').join(' ');
    pending = '';
  };
  const newline = (count: number) => {
    flushText();
    out = trimSpacesEnd(out);
    if (!out) {
      return;
    }
    let have = 0;
    for (let k = out.length - 1; k >= 0 && out[k] === '\n'; k--) {
      have++;
    }
    if (have < count) {
      out += '\n'.repeat(count - have);
    }
  };

  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    const textEnd = lt < 0 ? html.length : lt;
    if (!skipDepth) {
      pending += html.slice(i, textEnd);
    }
    if (lt < 0) {
      break;
    }
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end < 0 ? html.length : end + 3;
      continue;
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt);
      i = end < 0 ? html.length : end + 1;
      continue;
    }
    const tag = andesScanHtmlTag(html, lt);
    if (!tag) {
      if (!skipDepth) {
        pending += '<';
      }
      i = lt + 1;
      continue;
    }
    i = tag.end;
    const { name } = tag;
    if (skipDepth) {
      if (name === skipName && !VOID_TAGS.has(name)) {
        skipDepth += tag.closing ? -1 : tag.selfClosing ? 0 : 1;
      }
      continue;
    }
    if (
      !tag.closing &&
      (SKIP_TAGS.has(name) || isHidden(tag)) &&
      !VOID_TAGS.has(name) &&
      !tag.selfClosing
    ) {
      flushText();
      skipName = name;
      skipDepth = 1;
      continue;
    }
    if (tag.closing) {
      if (name === 'a') {
        flushText();
        const link = links.pop();
        if (link && linkUrls) {
          const label = out.slice(link.startLength).trim();
          const href = link.href;
          const shown = href.startsWith('mailto:') ? href.slice(7) : href;
          if (
            href &&
            !href.startsWith('#') &&
            label !== shown &&
            label !== href
          ) {
            out += label ? ` (${shown})` : shown;
          }
        }
      } else if (name === 'ul' || name === 'ol') {
        lists.pop();
        newline(lists.length ? 1 : 2);
      } else if (name === 'pre') {
        flushText();
        pre = Math.max(0, pre - 1);
        newline(2);
      } else if (PARAGRAPH_TAGS.has(name)) {
        newline(2);
      } else if (BLOCK_TAGS.has(name) || name === 'li') {
        newline(1);
      } else if (name === 'td' || name === 'th') {
        flushText();
      }
      continue;
    }
    switch (name) {
      case 'br':
        flushText();
        out += '\n';
        break;
      case 'hr':
        newline(1);
        out += '---';
        newline(2);
        break;
      case 'img': {
        const alt = getHtmlAttribute(tag, 'alt');
        if (imageAlt && alt) {
          pending += `[${alt}]`;
        }
        break;
      }
      case 'a':
        flushText();
        links.push({
          href: (getHtmlAttribute(tag, 'href') ?? '').trim(),
          startLength: out.length,
        });
        break;
      case 'ul':
      case 'ol':
        newline(1);
        lists.push({ ordered: name === 'ol', count: 0 });
        break;
      case 'li': {
        newline(1);
        const list = lists[lists.length - 1];
        const indent = '  '.repeat(Math.max(0, lists.length - 1));
        if (list?.ordered) {
          list.count++;
          out += `${indent}${list.count}. `;
        } else {
          out += `${indent}- `;
        }
        break;
      }
      case 'tr':
        newline(1);
        cellInRow = 0;
        break;
      case 'td':
      case 'th':
        flushText();
        if (cellInRow > 0 && out && !out.endsWith('\n')) {
          out += '  ';
        }
        cellInRow++;
        break;
      case 'pre':
        newline(2);
        pre++;
        break;
      default:
        if (PARAGRAPH_TAGS.has(name)) {
          newline(2);
        } else if (BLOCK_TAGS.has(name)) {
          newline(1);
        }
    }
  }
  flushText();
  return out
    .split('\n')
    .map(trimSpacesEnd)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ----------------------------------------------------------------------------- style inlining */

/** CSS declarations by selector: `tag`, `.class` or `tag.class`. */
export type AndesTemplateStyleMap = Readonly<
  Record<string, string | Readonly<Record<string, string>>>
>;

function declarations(
  value: string | Readonly<Record<string, string>>,
): string {
  if (typeof value === 'string') {
    return value.trim().replace(/;+$/, '');
  }
  return Object.entries(value)
    .map(([property, v]) => `${property}: ${v}`)
    .join('; ');
}

function matches(
  selector: string,
  tag: AndesTemplateHtmlTag,
  classes: readonly string[],
): boolean {
  const dot = selector.indexOf('.');
  const tagPart = dot < 0 ? selector : selector.slice(0, dot);
  const classPart = dot < 0 ? '' : selector.slice(dot + 1);
  if (tagPart && tagPart.toLowerCase() !== tag.name) {
    return false;
  }
  return (
    !classPart || classPart.split('.').every((name) => classes.includes(name))
  );
}

/**
 * Writes the style map into `style` attributes, which is what email clients read: map rules
 * first (tag rules, then class rules), then the element's own `style`, which wins.
 */
export function andesInlineStyles(
  html: string,
  styles: AndesTemplateStyleMap,
): string {
  const selectors = Object.keys(styles).sort(
    (a, b) => Number(a.includes('.')) - Number(b.includes('.')),
  );
  if (!selectors.length) {
    return html;
  }
  return andesRewriteHtmlTags(html, (tag) => {
    const classes = (getHtmlAttribute(tag, 'class') ?? '')
      .split(' ')
      .filter(Boolean);
    const rules = selectors
      .filter((selector) => matches(selector, tag, classes))
      .map((selector) => declarations(present(styles[selector])))
      .filter(Boolean);
    if (!rules.length) {
      return undefined;
    }
    const own = (getHtmlAttribute(tag, 'style') ?? '')
      .trim()
      .replace(/;+$/, '');
    setHtmlAttribute(tag, 'style', [...rules, own].filter(Boolean).join('; '));
    return printHtmlTag(tag);
  });
}
