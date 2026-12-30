/*
 * The address policy of the Markdown parts. A document may come from a person or a model, so an
 * address is trusted only when it is a plain web address, a mail or phone link, or a relative
 * path. Everything else (`javascript:`, `data:`, `vbscript:`, `file:`, a scheme hidden behind
 * control characters or entities) is refused and the text is shown without a link. Internal
 * helpers plus the public `andesSanitizeMarkdownUrl`.
 */

/** Characters a browser ignores inside a scheme (tabs, newlines, other controls, zero-width). */
function isIgnorable(code: number): boolean {
  return (
    code <= 0x20 ||
    (code >= 0x7f && code <= 0x9f) ||
    (code >= 0x200b && code <= 0x200d) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0xfeff ||
    code === 0xad
  );
}

/** Removes the characters a browser ignores; spaces stay when `keepSpaces` is set. */
function strip(url: string, keepSpaces = false): string {
  let out = '';
  for (let i = 0; i < url.length; i++) {
    const code = url.charCodeAt(i);
    if (!isIgnorable(code) || (keepSpaces && code === 0x20)) {
      out += url[i];
    }
  }
  return keepSpaces ? out.trim() : out;
}

const LINK_SCHEMES: ReadonlySet<string> = new Set([
  'http',
  'https',
  'mailto',
  'tel',
]);
const IMAGE_SCHEMES: ReadonlySet<string> = new Set(['http', 'https']);

/** The scheme of an address (lower case), `''` when it has none, `null` when it is malformed. */
function schemeOf(probe: string): string | null {
  const colon = probe.indexOf(':');
  if (colon < 0) {
    return '';
  }
  // A `/`, `?` or `#` before the colon means the colon belongs to a path or a query.
  for (let i = 0; i < colon; i++) {
    const c = probe[i];
    if (c === '/' || c === '?' || c === '#') {
      return '';
    }
  }
  const scheme = probe.slice(0, colon).toLowerCase();
  if (scheme.length === 0 || !/^[a-z][a-z0-9+.-]*$/.test(scheme)) {
    return null;
  }
  return scheme;
}

/**
 * Returns the address cleaned of control characters when it may be used, or `null` when it may
 * not. Links accept `http`, `https`, `mailto`, `tel` and relative addresses; images accept `http`,
 * `https` and relative addresses. `data:` is refused for both.
 */
export function andesSanitizeMarkdownUrl(
  url: string,
  kind: 'link' | 'image' = 'link',
): string | null {
  const probe = strip(url);
  if (probe.length === 0) {
    return null;
  }
  // A backslash is read as a slash by browsers: `/\evil.test` would leave the site.
  if (probe.startsWith('/\\') || probe.startsWith('\\')) {
    return null;
  }
  const scheme = schemeOf(probe);
  if (scheme === null) {
    return null;
  }
  const allowed = kind === 'image' ? IMAGE_SCHEMES : LINK_SCHEMES;
  return scheme === '' || allowed.has(scheme) ? strip(url, true) : null;
}

/** `true` when the address is an absolute web address (or a `//host` one). */
export function isWebUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('//')
  );
}

/** `true` when the address leads to a site other than `origin` (the page's own host). */
export function isExternalUrl(
  url: string,
  mode: 'auto' | 'always' | 'never',
  host: string | null,
): boolean {
  if (mode === 'never' || url.startsWith('#')) {
    return false;
  }
  const lower = url.toLowerCase();
  if (lower.startsWith('mailto:') || lower.startsWith('tel:')) {
    return false;
  }
  if (mode === 'always') {
    return true;
  }
  if (!isWebUrl(url)) {
    return false;
  }
  if (host === null) {
    return true;
  }
  try {
    return new URL(url, `https://${host}`).host.toLowerCase() !== host;
  } catch {
    return true;
  }
}
