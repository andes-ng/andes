import { present } from './present'; /**
 * Links: what a stored or pasted link may point at, and how typed text becomes one.
 *
 * Two functions, one rule. `andesRichTextSanitizeUrl` is the strict gate every link passes on
 * its way into a document (pasted HTML, parsed Markdown, JSON, the toolbar): only the
 * `http`, `https`, `mailto` and `tel` schemes, a root-relative path, a fragment or a query
 * survive, so `javascript:`, `data:`, `vbscript:`, `file:` and every other scheme are refused
 * - whatever the casing, whitespace, control characters or entities used to hide them.
 * `andesRichTextNormalizeLinkInput` is the lenient front for what a person types ("example.com",
 * "me@example.com"): it adds the scheme and then runs the same gate.
 */

/** The schemes a link may use. */
export const ANDES_RICH_TEXT_LINK_PROTOCOLS: readonly string[] = [
  'http',
  'https',
  'mailto',
  'tel',
];

const MAX_URL_LENGTH = 2048;

/** Characters a browser ignores or strips inside a scheme (so `java\tscript:` still runs). */
function isInvisible(code: number): boolean {
  return (
    code <= 0x20 ||
    (code >= 0x7f && code <= 0xa0) ||
    code === 0x1680 ||
    code === 0x180e ||
    (code >= 0x2000 && code <= 0x200f) ||
    (code >= 0x2028 && code <= 0x202f) ||
    (code >= 0x205f && code <= 0x2064) ||
    code === 0x3000 ||
    code === 0xfeff
  );
}

function compact(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    if (!isInvisible(value.charCodeAt(i))) {
      out += value[i];
    }
  }
  return out;
}

function hasWhitespaceOrControl(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    if (isInvisible(value.charCodeAt(i))) {
      return true;
    }
  }
  return false;
}

/** The scheme of a URL as a browser would read it, or `null` when there is none. */
function schemeOf(value: string): string | null {
  const text = compact(value);
  const colon = text.indexOf(':');
  if (colon < 1) {
    return null;
  }
  const scheme = text.slice(0, colon).toLowerCase();
  const first = scheme.charCodeAt(0);
  if (first < 97 || first > 122) {
    return null;
  }
  for (let i = 1; i < scheme.length; i++) {
    const c = scheme.charCodeAt(i);
    const ok =
      (c >= 97 && c <= 122) ||
      (c >= 48 && c <= 57) ||
      c === 43 ||
      c === 45 ||
      c === 46;
    if (!ok) {
      return null;
    }
  }
  return scheme;
}

/**
 * The URL when it is safe to store as a link, otherwise `null`. The returned text is the input
 * trimmed, never rewritten.
 */
export function andesRichTextSanitizeUrl(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const url = raw.trim();
  if (url === '' || url.length > MAX_URL_LENGTH) {
    return null;
  }
  const scheme = schemeOf(url);
  if (scheme === null) {
    // Relative: a root path ("/docs"), a fragment or a query. "//host" and "/\host" are
    // protocol-relative to a browser, so they are refused like any other host.
    const first = url[0];
    if (first === '#' || first === '?') {
      return hasWhitespaceOrControl(url) ? null : url;
    }
    if (first === '/') {
      const second = url[1];
      if (second === '/' || second === '\\') {
        return null;
      }
      return hasWhitespaceOrControl(url) ? null : url;
    }
    return null;
  }
  if (!ANDES_RICH_TEXT_LINK_PROTOCOLS.includes(scheme)) {
    return null;
  }
  if (hasWhitespaceOrControl(url)) {
    return null;
  }
  if (scheme === 'http' || scheme === 'https') {
    try {
      const parsed = new URL(url);
      return parsed.hostname === '' ? null : url;
    } catch {
      return null;
    }
  }
  // mailto: and tel: carry a target after the colon.
  return url.length > scheme.length + 1 ? url : null;
}

function looksLikeEmail(value: string): boolean {
  const at = value.indexOf('@');
  if (at < 1 || at !== value.lastIndexOf('@')) {
    return false;
  }
  if (value.includes('/') || hasWhitespaceOrControl(value)) {
    return false;
  }
  const domain = value.slice(at + 1);
  return (
    domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.')
  );
}

/**
 * What a person typed into a link field, as a safe URL: "me@example.com" becomes a `mailto:`
 * link and "example.com" an `https:` one. `null` when it cannot be a safe link.
 */
export function andesRichTextNormalizeLinkInput(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const text = raw.trim();
  if (text === '') {
    return null;
  }
  if (schemeOf(text) !== null) {
    return andesRichTextSanitizeUrl(text);
  }
  if (looksLikeEmail(text)) {
    return andesRichTextSanitizeUrl(`mailto:${text}`);
  }
  const first = text[0];
  if (first === '/' || first === '#' || first === '?') {
    return andesRichTextSanitizeUrl(text);
  }
  if (text.includes('.') && !hasWhitespaceOrControl(text)) {
    return andesRichTextSanitizeUrl(`https://${text}`);
  }
  return null;
}

/** Escapes text for an HTML text node or a double-quoted attribute value. */
export function andesRichTextEscapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Whether `value` starts with a `{{ ... }}` token (a link or source written by a variable). */
function startsWithToken(value: string): boolean {
  if (!value.startsWith('{{')) {
    return false;
  }
  const close = value.indexOf('}}');
  if (close === -1) {
    return false;
  }
  const inner = value.slice(2, close);
  return inner.trim() !== '' && !inner.includes('{') && !inner.includes('<');
}

/**
 * A link target for a template: what `andesRichTextSanitizeUrl` accepts, or an address that
 * starts with a `{{ variable }}` token (`{{ links.reset }}`, `{{ base }}/orders`). The merged
 * value is the template engine's (or the sender's) to check: it is data, not markup.
 */
export function andesRichTextSanitizeLink(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const url = raw.trim();
  if (url.length > MAX_URL_LENGTH) {
    return null;
  }
  if (startsWithToken(url)) {
    return hasWhitespaceOrControl(url.replace(/\{\{[^{}]*\}\}/g, ''))
      ? null
      : url;
  }
  return andesRichTextSanitizeUrl(url);
}

const IMAGE_DATA_TYPES = ['png', 'jpeg', 'jpg', 'gif', 'webp', 'avif'];

/**
 * An image source when it is safe to show and store: `http(s)`, a root path, `cid:` (an image
 * attached to an email), a `{{ variable }}`, or a `data:image/...;base64,` URL of a raster type
 * (SVG is refused: it can carry script). `null` otherwise.
 */
export function andesRichTextSanitizeImageSrc(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const src = raw.trim();
  if (src === '') {
    return null;
  }
  if (src.toLowerCase().startsWith('data:')) {
    const comma = src.indexOf(',');
    const header = src.slice(5, comma).toLowerCase();
    const [type, encoding] = header.split(';');
    if (
      comma === -1 ||
      encoding !== 'base64' ||
      !present(type).startsWith('image/') ||
      !IMAGE_DATA_TYPES.includes(present(type).slice(6))
    ) {
      return null;
    }
    const body = src.slice(comma + 1);
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      const ok =
        (present(c) >= 'A' && present(c) <= 'Z') ||
        (present(c) >= 'a' && present(c) <= 'z') ||
        (present(c) >= '0' && present(c) <= '9') ||
        c === '+' ||
        c === '/' ||
        c === '=';
      if (!ok) {
        return null;
      }
    }
    return src;
  }
  if (src.toLowerCase().startsWith('cid:')) {
    return src.length > 4 && !hasWhitespaceOrControl(src) ? src : null;
  }
  if (startsWithToken(src)) {
    return andesRichTextSanitizeLink(src);
  }
  const safe = andesRichTextSanitizeUrl(src);
  if (safe === null) {
    return null;
  }
  const scheme = schemeOf(safe);
  return scheme === null || scheme === 'http' || scheme === 'https'
    ? safe.startsWith('#') || safe.startsWith('?')
      ? null
      : safe
    : null;
}

/** A colour as `#rrggbb` (from `#rgb`, `#rrggbb` or `rgb(r, g, b)`), or `null`. */
export function andesRichTextSanitizeColor(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const value = raw.trim().toLowerCase();
  const hex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  if (/^#[0-9a-f]{6}$/.test(value)) {
    return value;
  }
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  const inside = /^rgba?\(([^()]*)\)$/.exec(value)?.[1];
  const parts = inside?.split(',').map((part) => part.trim()) ?? [];
  const [red, green, blue, alpha] = parts;
  const channels = [red, green, blue].filter(
    (part): part is string => !!part && /^\d{1,3}$/.test(part),
  );
  const alphaIsNumber = alpha === undefined || /^[\d.]+$/.test(alpha);
  if (parts.length <= 4 && channels.length === 3 && alphaIsNumber) {
    if (alpha !== undefined && Number(alpha) === 0) {
      return null;
    }
    return `#${channels.map((channel) => hex(Number(channel))).join('')}`;
  }
  return null;
}
