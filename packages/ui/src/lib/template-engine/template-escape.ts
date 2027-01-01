/*
 * Escaping and URL rules. Everything here is a plain character loop: no regular expression built
 * from data, no DOM, so it runs the same in a browser, a worker and on a server.
 */

/** How a rendered value is made safe for where it lands. */
export type AndesTemplateEscapeMode =
  'html' | 'attr' | 'url' | 'text' | 'markdown' | 'none';

/** A value a formatter vouches for: it is written without escaping (only into HTML text). */
export class AndesTemplateSafeHtml {
  constructor(readonly html: string) {}

  toString(): string {
    return this.html;
  }
}

/** Marks trusted HTML (from your own code, never from user data) so it is written as is. */
export function andesMarkSafeHtml(html: string): AndesTemplateSafeHtml {
  return new AndesTemplateSafeHtml(html);
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

/** Escapes `& < > " ' \`` for HTML text and quoted attribute values. */
export function andesEscapeHtml(value: string): string {
  let out = '';
  for (const ch of value) {
    out += HTML_ESCAPES[ch] ?? ch;
  }
  return out;
}

/**
 * Escapes for an attribute value. Quoted values need the HTML escapes; an unquoted value has
 * every character that is not a letter or a digit written as a character reference, so it cannot
 * end the value or start another attribute.
 */
export function andesEscapeAttribute(value: string, quoted = true): string {
  if (quoted) {
    return andesEscapeHtml(value);
  }
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) as number;
    const plain =
      (code >= 48 && code <= 57) ||
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      code > 127;
    out += plain ? ch : `&#x${code.toString(16)};`;
  }
  return out;
}

/** Escapes the characters that would change Markdown formatting. */
export function andesEscapeMarkdown(value: string): string {
  let out = '';
  for (const ch of value) {
    out += '\\`*_{}[]()#+-.!|<>~'.includes(ch) ? `\\${ch}` : ch;
  }
  return out;
}

/**
 * Removes control characters (keeping tab and line breaks) and the invisible bidirectional
 * overrides that can make a plain-text message read differently from what it contains.
 */
export function andesCleanPlainText(value: string): string {
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) as number;
    const control =
      (code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127;
    const bidi =
      (code >= 0x202a && code <= 0x202e) || (code >= 0x2066 && code <= 0x2069);
    if (!control && !bidi) {
      out += ch;
    }
  }
  return out;
}

/* ------------------------------------------------------------------------------------------ URLs */

export interface AndesTemplateUrlPolicy {
  /** Schemes a link may use. Default: `http`, `https`, `mailto`, `tel`. */
  allowedSchemes?: readonly string[] | undefined;
  /** Allow relative URLs (`/path`, `#top`, `?q=1`). Default true. */
  allowRelative?: boolean | undefined;
}

export interface AndesTemplateImagePolicy {
  /** Only `https:` images (the default), or also `http:`. */
  requireHttps?: boolean | undefined;
  /** Allow `data:image/png|jpeg|gif|webp|svg+xml` images. Default true. */
  allowDataImages?: boolean | undefined;
  /** When set, only images on these hosts (or their subdomains) are allowed. */
  allowedHosts?: readonly string[] | undefined;
  /** Allow relative image URLs (fine in a page, never in an email). Default true. */
  allowRelative?: boolean | undefined;
}

export const ANDES_TEMPLATE_DEFAULT_URL_SCHEMES: readonly string[] = [
  'http',
  'https',
  'mailto',
  'tel',
];

/** What a browser would read as the scheme: ASCII whitespace and control characters dropped. */
function urlScheme(url: string): string | null {
  let compact = '';
  for (const ch of url) {
    const code = ch.charCodeAt(0);
    if (code > 32 && code !== 127) {
      compact += ch;
    }
  }
  for (let i = 0; i < compact.length; i++) {
    const ch = compact[i];
    if (ch === ':') {
      return i === 0 ? null : compact.slice(0, i).toLowerCase();
    }
    if (ch === '/' || ch === '?' || ch === '#') {
      return null;
    }
  }
  return null;
}

const DATA_IMAGE_PREFIXES = [
  'data:image/png',
  'data:image/jpeg',
  'data:image/jpg',
  'data:image/gif',
  'data:image/webp',
  'data:image/svg+xml',
];

/** True when `url` is safe to put in a link under the policy. */
export function andesIsSafeUrl(
  url: string,
  policy: AndesTemplateUrlPolicy = {},
): boolean {
  const value = url.trim();
  if (!value) {
    return false;
  }
  const scheme = urlScheme(value);
  if (scheme === null) {
    return policy.allowRelative !== false;
  }
  return (policy.allowedSchemes ?? ANDES_TEMPLATE_DEFAULT_URL_SCHEMES).includes(
    scheme,
  );
}

/** True when `url` is an image the policy allows. */
export function andesIsSafeImageUrl(
  url: string,
  policy: AndesTemplateImagePolicy = {},
): boolean {
  const value = url.trim();
  if (!value) {
    return false;
  }
  const scheme = urlScheme(value);
  if (scheme === 'data') {
    const lower = value.toLowerCase();
    return (
      policy.allowDataImages !== false &&
      DATA_IMAGE_PREFIXES.some((prefix) => lower.startsWith(prefix))
    );
  }
  if (scheme === null) {
    return policy.allowRelative !== false;
  }
  if (
    scheme !== 'https' &&
    !(scheme === 'http' && policy.requireHttps === false)
  ) {
    return false;
  }
  if (policy.allowedHosts?.length) {
    let host: string;
    try {
      host = new URL(value).hostname.toLowerCase();
    } catch {
      return false;
    }
    return policy.allowedHosts.some((allowed) => {
      const name = allowed.toLowerCase();
      return host === name || host.endsWith(`.${name}`);
    });
  }
  return true;
}

/** The value written in place of a refused URL. */
export const ANDES_TEMPLATE_BLOCKED_URL = 'about:invalid#blocked';

/**
 * A CSS value is accepted when it holds only characters a plain value needs (`#0a7`, `12px`,
 * `rgb(0 0 0 / 50%)`, `"Inter", sans-serif`), and none that could end the declaration, open a
 * block, load a URL or run an expression.
 */
export function andesIsSafeCssValue(value: string): boolean {
  const lower = value.toLowerCase();
  if (
    lower.includes('url(') ||
    lower.includes('expression') ||
    lower.includes('javascript') ||
    lower.includes('/*')
  ) {
    return false;
  }
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    const ok =
      (code >= 48 && code <= 57) ||
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      ' #%.,()-_/+"\''.includes(ch) ||
      code > 127;
    if (!ok) {
      return false;
    }
  }
  return true;
}

/* -------------------------------------------------------------------------- HTML context tracker */

/** Where in an HTML document the next written character lands. */
export type AndesTemplateHtmlContext =
  | { kind: 'text' }
  | { kind: 'rcdata'; tag: string }
  | { kind: 'script' }
  | { kind: 'style' }
  | { kind: 'comment' }
  | { kind: 'tag'; tag: string }
  | { kind: 'attr-name'; tag: string }
  | {
      kind: 'attr';
      tag: string;
      name: string;
      quote: '"' | "'" | '';
      /** Nothing has been written in the value yet. */
      atStart: boolean;
    };

type State =
  | 'text'
  | 'tag-open'
  | 'tag-name'
  | 'end-tag'
  | 'in-tag'
  | 'attr-name'
  | 'after-attr-name'
  | 'before-value'
  | 'value'
  | 'comment'
  | 'markup'
  | 'bogus'
  | 'raw';

const RAW_TAGS = [
  'script',
  'style',
  'textarea',
  'title',
  'xmp',
  'iframe',
  'noscript',
  'noembed',
  'noframes',
];

/** Attributes holding a URL. */
export const ANDES_TEMPLATE_URL_ATTRIBUTES: readonly string[] = [
  'href',
  'src',
  'action',
  'formaction',
  'poster',
  'background',
  'cite',
  'longdesc',
  'manifest',
  'xlink:href',
  'srcset',
  'data',
  'ping',
];

/**
 * Follows the literal text of a template through a small HTML tokenizer, so each value can be
 * escaped for the spot it lands in: text, an attribute value (and which attribute), a URL, a style,
 * a script, a comment. Only template text and trusted HTML are fed to it, never escaped data.
 */
export class AndesTemplateHtmlTracker {
  private state: State = 'text';
  private tag = '';
  private closing = false;
  private attr = '';
  private quote: '"' | "'" | '' = '';
  private attrValue = '';
  private rawTag = '';
  private tail = '';

  feed(text: string): void {
    for (const ch of text) {
      this.step(ch);
    }
  }

  private step(ch: string): void {
    const space =
      ch === ' ' || ch === '\n' || ch === '\t' || ch === '\r' || ch === '\f';
    switch (this.state) {
      case 'text':
        if (ch === '<') {
          this.state = 'tag-open';
        }
        return;
      case 'tag-open':
        if (ch === '!') {
          this.state = 'markup';
          this.tail = '';
        } else if (ch === '/') {
          this.state = 'end-tag';
          this.tag = '';
          this.closing = true;
        } else if (/[A-Za-z]/.test(ch)) {
          this.state = 'tag-name';
          this.tag = ch.toLowerCase();
          this.closing = false;
        } else {
          this.state = 'text';
        }
        return;
      case 'markup':
        this.tail += ch;
        if (this.tail === '--') {
          this.state = 'comment';
          this.tail = '';
        } else if (this.tail !== '-') {
          // A doctype or a bogus comment: skip to `>`.
          this.state = ch === '>' ? 'text' : 'bogus';
        }
        return;
      case 'bogus':
        if (ch === '>') {
          this.state = 'text';
        }
        return;
      case 'comment':
        this.tail = (this.tail + ch).slice(-3);
        if (this.tail === '-->') {
          this.state = 'text';
          this.tail = '';
        }
        return;
      case 'end-tag':
      case 'tag-name':
        if (space || ch === '/') {
          this.state = 'in-tag';
        } else if (ch === '>') {
          this.endTag();
        } else {
          this.tag += ch.toLowerCase();
        }
        return;
      case 'in-tag':
        if (ch === '>') {
          this.endTag();
        } else if (!space && ch !== '/') {
          this.state = 'attr-name';
          this.attr = ch.toLowerCase();
        }
        return;
      case 'attr-name':
        if (ch === '=') {
          this.state = 'before-value';
        } else if (ch === '>') {
          this.endTag();
        } else if (space) {
          this.state = 'after-attr-name';
        } else if (ch === '/') {
          this.state = 'in-tag';
        } else {
          this.attr += ch.toLowerCase();
        }
        return;
      case 'after-attr-name':
        if (ch === '=') {
          this.state = 'before-value';
        } else if (ch === '>') {
          this.endTag();
        } else if (!space) {
          this.state = 'attr-name';
          this.attr = ch.toLowerCase();
        }
        return;
      case 'before-value':
        if (ch === '"' || ch === "'") {
          this.state = 'value';
          this.quote = ch;
          this.attrValue = '';
        } else if (ch === '>') {
          this.endTag();
        } else if (!space) {
          this.state = 'value';
          this.quote = '';
          this.attrValue = ch;
        }
        return;
      case 'value':
        if (this.quote ? ch === this.quote : space) {
          this.state = 'in-tag';
        } else if (!this.quote && ch === '>') {
          this.endTag();
        } else {
          this.attrValue += ch;
        }
        return;
      case 'raw': {
        this.tail = (this.tail + ch.toLowerCase()).slice(
          -(this.rawTag.length + 2),
        );
        if (this.tail === `</${this.rawTag}`) {
          this.state = 'end-tag';
          this.tag = this.rawTag;
          this.closing = true;
          this.tail = '';
        }
        return;
      }
    }
  }

  private endTag(): void {
    if (!this.closing && RAW_TAGS.includes(this.tag)) {
      this.state = 'raw';
      this.rawTag = this.tag;
      this.tail = '';
    } else {
      this.state = 'text';
    }
  }

  /** The context a value written now would land in. */
  get context(): AndesTemplateHtmlContext {
    switch (this.state) {
      case 'text':
        return { kind: 'text' };
      case 'raw':
        return this.rawTag === 'script'
          ? { kind: 'script' }
          : this.rawTag === 'style'
            ? { kind: 'style' }
            : this.rawTag === 'textarea' || this.rawTag === 'title'
              ? { kind: 'rcdata', tag: this.rawTag }
              : { kind: 'script' };
      case 'comment':
      case 'markup':
      case 'bogus':
        return { kind: 'comment' };
      case 'value':
        return {
          kind: 'attr',
          tag: this.tag,
          name: this.attr,
          quote: this.quote,
          atStart: this.attrValue.length === 0,
        };
      case 'before-value':
        return {
          kind: 'attr',
          tag: this.tag,
          name: this.attr,
          quote: '',
          atStart: true,
        };
      case 'attr-name':
      case 'after-attr-name':
        return { kind: 'attr-name', tag: this.tag };
      default:
        return { kind: 'tag', tag: this.tag };
    }
  }

  /** Records a value written into an attribute (escaped data does not change the state). */
  wroteValue(text: string): void {
    if (this.state === 'value') {
      this.attrValue += text;
    } else if (this.state === 'before-value' && text.length) {
      // An unquoted value written by data: the attribute now has a value.
      this.state = 'value';
      this.quote = '';
      this.attrValue = text;
    }
  }

  /** The attribute value so far already settles where a URL goes (it has `:`, `/`, `?` or `#`). */
  attributeValueHasUrlStart(): boolean {
    for (const ch of this.attrValue) {
      if (ch === ':' || ch === '/' || ch === '?' || ch === '#') {
        return true;
      }
    }
    return false;
  }
}
