import type { TemplateAst, TemplateIssue } from './template-ast';
import {
  escapeHtml,
  isSafeCssValue,
  isSafeImageUrl,
  isSafeUrl,
  type TemplateImagePolicy,
} from './template-escape';
import {
  getHtmlAttribute,
  htmlToText,
  inlineStyles,
  printHtmlTag,
  rewriteHtmlTags,
  setHtmlAttribute,
  type TemplateStyleMap,
} from './template-html';
import {
  renderTemplateDetailed,
  type TemplateRenderOptions,
} from './template-render';
import {
  templateDirection,
  withTemplateContext,
  type AndesBrand,
  type AndesBrandVariables,
  type AndesSystemVariableOptions,
} from './template-store';
import { present } from './present';

/*
 * Output targets built on `renderTemplate`: escaped HTML, plain text, Markdown, a table-based
 * email with inlined styles and a text alternative, a notification for every channel, and a
 * document ready for the browser's print to PDF. Binary formats plug in through an adapter.
 */

type Template = string | TemplateAst;

/** Options shared by the output helpers: render options plus the reserved namespaces. */
export interface TemplateOutputOptions extends Omit<
  TemplateRenderOptions,
  'escape'
> {
  /** The brand behind `brand.*`. */
  brand?: AndesBrand | null | undefined;
  /** The values behind `system.*` (`now` and `locale` default to the render's). */
  system?: AndesSystemVariableOptions | undefined;
}

export interface TemplateOutputResult {
  missing: string[];
  warnings: TemplateIssue[];
}

function context(
  data: unknown,
  options: TemplateOutputOptions,
): Record<string, unknown> {
  return withTemplateContext(data, {
    brand: options.brand,
    system: {
      now: options.now,
      locale: options.locale,
      timeZone: options.timeZone,
      ...options.system,
    },
  });
}

function render(
  template: Template,
  data: Record<string, unknown>,
  options: TemplateOutputOptions,
  escape: TemplateRenderOptions['escape'],
) {
  return renderTemplateDetailed(template, data, { ...options, escape });
}

function merge(
  target: TemplateOutputResult,
  result: TemplateOutputResult,
): void {
  for (const path of result.missing) {
    if (!target.missing.includes(path)) {
      target.missing.push(path);
    }
  }
  target.warnings.push(...result.warnings);
}

/** HTML with every value escaped for where it lands; `brand.*` and `system.*` filled. */
export function renderHtml(
  template: Template,
  data: unknown,
  options: TemplateOutputOptions = {},
): string {
  return render(template, context(data, options), options, 'html').output;
}

/** Plain text (SMS, push, a text email written by hand): values unescaped, control characters removed. */
export function renderPlainText(
  template: Template,
  data: unknown,
  options: TemplateOutputOptions = {},
): string {
  return render(template, context(data, options), options, 'text').output;
}

/** Markdown, with the Markdown characters in values escaped so data cannot add formatting or links. */
export function renderMarkdown(
  template: Template,
  data: unknown,
  options: TemplateOutputOptions = {},
): string {
  return render(template, context(data, options), options, 'markdown').output;
}

/* -------------------------------------------------------------------------------------- email */

export interface AndesEmailTemplate {
  /** The subject (a plain-text template). */
  subject?: Template | undefined;
  /** The inbox preview text (a plain-text template). */
  preheader?: Template | undefined;
  /** The content (an HTML template), placed in the branded layout. */
  body: Template;
  /** A text alternative written by hand; by default it is made from the HTML. */
  text?: Template | undefined;
  /** Extra CSS by selector (`p`, `.button`, `td.total`), inlined after the brand styles. */
  styles?: TemplateStyleMap | undefined;
  /** `branded` (default) wraps the body with the logo header and the footer; `none` sends the body alone. */
  layout?: 'branded' | 'none' | undefined;
  /** Content width in pixels. Default 600. */
  width?: number | undefined;
}

export interface AndesEmailOptions extends TemplateOutputOptions {
  /** Base URL that makes relative image and link URLs absolute (email clients need absolute ones). */
  baseUrl?: string | undefined;
  /** Which images may be used. Default: https only, data images not allowed (most clients block them). */
  imagePolicy?: TemplateImagePolicy | undefined;
}

export interface AndesEmailResult extends TemplateOutputResult {
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

/** The inline styles a branded email starts from, by selector. */
export function brandEmailStyles(brand: AndesBrandVariables): TemplateStyleMap {
  const { colors } = brand;
  return {
    body: `margin: 0; padding: 0; background-color: ${colors.background}`,
    p: `margin: 0 0 16px; font-size: 16px; line-height: 24px; color: ${colors.text}`,
    h1: `margin: 0 0 16px; font-family: ${brand.headingFontFamily}; font-size: 24px; line-height: 32px; color: ${colors.text}`,
    h2: `margin: 0 0 12px; font-family: ${brand.headingFontFamily}; font-size: 20px; line-height: 28px; color: ${colors.text}`,
    a: `color: ${colors.primary}`,
    'a.button': `display: inline-block; padding: 12px 20px; border-radius: 6px; background-color: ${colors.primary}; color: ${colors.onPrimary}; font-weight: 600; text-decoration: none`,
    'table.data': 'width: 100%; border-collapse: collapse',
    th: `padding: 8px; border-bottom: 1px solid ${colors.border}; text-align: start; font-size: 14px; color: ${colors.muted}`,
    'td.cell': `padding: 8px; border-bottom: 1px solid ${colors.border}; font-size: 14px; color: ${colors.text}`,
    '.muted': `color: ${colors.muted}; font-size: 13px; line-height: 20px`,
  };
}

const EMAIL_LAYOUT = `<!DOCTYPE html>
<html lang="{{ system.locale }}" dir="{{ system.direction }}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<title>{{ email.subject }}</title>
</head>
<body style="margin: 0; padding: 0; background-color: {{ brand.colors.background }}">
{{#if email.preheader}}<div style="display: none; max-height: 0; overflow: hidden; mso-hide: all">{{ email.preheader }}</div>{{/if}}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: {{ brand.colors.background }}">
<tr><td align="center" style="padding: 24px 12px">
<table role="presentation" width="{{ email.width }}" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: {{ email.width }}px">
{{#if brand.logoUrl}}<tr><td align="center" style="padding: 8px 0 24px"><img src="{{ brand.logoUrl }}" alt="{{ brand.logoAlt }}" width="{{ brand.logoWidth }}"></td></tr>{{/if}}
<tr><td style="padding: 32px; background-color: {{ brand.colors.surface }}; border-radius: 8px; font-family: {{ brand.fontFamily }}; color: {{ brand.colors.text }}; text-align: start">
{{{ email.content }}}
</td></tr>
<tr><td align="center" style="padding: 24px 16px; font-family: {{ brand.fontFamily }}; font-size: 12px; line-height: 18px; color: {{ brand.colors.muted }}">
{{#if brand.footer}}<p style="margin: 0 0 8px; font-size: 12px; line-height: 18px; color: {{ brand.colors.muted }}">{{ brand.footer }}</p>{{/if}}
{{#if brand.address}}<p style="margin: 0 0 8px; font-size: 12px; line-height: 18px; color: {{ brand.colors.muted }}">{{ brand.address }}</p>{{/if}}
{{#if brand.social}}<p style="margin: 0 0 8px; font-size: 12px; line-height: 18px">{{#each brand.social as link}}{{#if @index}} · {{/if}}<a href="{{ link.url }}" style="color: {{ brand.colors.muted }}">{{ link.label }}</a>{{/each}}</p>{{/if}}
{{#if system.unsubscribeUrl}}<p style="margin: 0; font-size: 12px; line-height: 18px"><a href="{{ system.unsubscribeUrl }}" style="color: {{ brand.colors.muted }}">{{ email.unsubscribeLabel }}</a></p>{{/if}}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const UNSUBSCRIBE_LABELS: Record<string, string> = {
  en: 'Unsubscribe',
  es: 'Darse de baja',
  pt: 'Cancelar inscrição',
  fr: 'Se désabonner',
  de: 'Abmelden',
  it: 'Annulla iscrizione',
  ar: 'إلغاء الاشتراك',
};

function absolute(url: string, base: string | undefined): string {
  if (
    !base ||
    !url ||
    url.startsWith('data:') ||
    url.startsWith('#') ||
    url.startsWith('mailto:') ||
    url.startsWith('tel:')
  ) {
    return url;
  }
  try {
    return new URL(url, base).toString();
  } catch {
    return url;
  }
}

/** Makes image and link URLs absolute and gives images the attributes email clients need. */
function prepareEmailHtml(
  html: string,
  options: AndesEmailOptions,
  result: TemplateOutputResult,
): string {
  return rewriteHtmlTags(html, (tag) => {
    if (tag.name === 'a') {
      const href = getHtmlAttribute(tag, 'href');
      if (href) {
        setHtmlAttribute(tag, 'href', absolute(href, options.baseUrl));
        if (!getHtmlAttribute(tag, 'target')) {
          setHtmlAttribute(tag, 'target', '_blank');
        }
        return printHtmlTag(tag);
      }
      return undefined;
    }
    if (tag.name !== 'img') {
      return undefined;
    }
    const src = absolute(getHtmlAttribute(tag, 'src') ?? '', options.baseUrl);
    const policy: TemplateImagePolicy = {
      allowDataImages: false,
      allowRelative: false,
      ...options.imagePolicy,
    };
    if (src && !isSafeImageUrl(src, policy)) {
      result.warnings.push({
        severity: 'warning',
        code: 'email-image',
        message: `The image "${src.slice(0, 80)}" is not an absolute https URL the image policy allows; many email clients will not show it`,
        start: { offset: 0, line: 1, column: 1 },
        end: { offset: 0, line: 1, column: 1 },
      });
    }
    setHtmlAttribute(tag, 'src', src);
    if (getHtmlAttribute(tag, 'alt') === null) {
      setHtmlAttribute(tag, 'alt', '');
    }
    if (getHtmlAttribute(tag, 'border') === null) {
      setHtmlAttribute(tag, 'border', '0');
    }
    const style = getHtmlAttribute(tag, 'style') ?? '';
    setHtmlAttribute(
      tag,
      'style',
      [
        'display: block',
        'max-width: 100%',
        'height: auto',
        'border: 0',
        'outline: none',
        style,
      ]
        .filter(Boolean)
        .join('; '),
    );
    return printHtmlTag(tag);
  });
}

/**
 * A complete HTML email: the body rendered with contextual escaping and wrapped in a table-based
 * branded layout (logo, card, footer with the address, social links and the unsubscribe link),
 * the styles inlined (brand styles, then `styles`, then each element's own), URLs made absolute,
 * images given `alt`, `border` and block display, plus the subject, the preview text and a plain
 * text alternative.
 */
export function renderEmailHtml(
  template: AndesEmailTemplate,
  data: unknown,
  options: AndesEmailOptions = {},
): AndesEmailResult {
  const values = context(data, options);
  const brand = values['brand'] as AndesBrandVariables;
  const result: TemplateOutputResult = { missing: [], warnings: [] };
  const plain = (source: Template | undefined) => {
    if (source === undefined) {
      return '';
    }
    const rendered = render(source, values, options, 'text');
    merge(result, rendered);
    return rendered.output.split('\n').join(' ').trim();
  };
  const subject = plain(template.subject);
  const preheader = plain(template.preheader);
  const body = render(template.body, values, options, 'html');
  merge(result, body);
  const styles: TemplateStyleMap = {
    ...brandEmailStyles(brand),
    ...template.styles,
  };
  const content = inlineStyles(body.output, styles);
  const language =
    String((values['system'] as { locale: string }).locale).split('-')[0] ?? '';
  const unsubscribeLabel =
    UNSUBSCRIBE_LABELS[language] ?? UNSUBSCRIBE_LABELS['en'];
  let html: string;
  if (template.layout === 'none') {
    html = content;
  } else {
    const layout = render(
      EMAIL_LAYOUT,
      {
        ...values,
        email: {
          subject,
          preheader,
          content,
          width: template.width ?? 600,
          unsubscribeLabel,
        },
      },
      { ...options, missing: 'empty', allowRaw: true },
      'html',
    );
    result.warnings.push(...layout.warnings);
    html = layout.output;
  }
  html = prepareEmailHtml(html, options, result);
  let text: string;
  if (template.text !== undefined) {
    const rendered = render(template.text, values, options, 'text');
    merge(result, rendered);
    text = rendered.output;
  } else {
    const footer = [brand.footer, brand.address].filter(Boolean).join('\n');
    const unsubscribe = (values['system'] as { unsubscribeUrl: string })
      .unsubscribeUrl;
    const absoluteBody = prepareEmailHtml(body.output, options, {
      missing: [],
      warnings: [],
    });
    text = [
      htmlToText(absoluteBody),
      footer,
      unsubscribe ? `${unsubscribeLabel}: ${unsubscribe}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  return { subject, preheader, html, text, ...result };
}

/* ------------------------------------------------------------------------------- notification */

/** One message, written once per channel. Every field is a template. */
export interface AndesNotificationTemplate {
  email?: AndesEmailTemplate | undefined;
  /** Plain text for SMS or a text-only channel. */
  text?: Template | undefined;
  push?:
    | {
        title: Template;
        body: Template;
        url?: Template | undefined;
        imageUrl?: Template | undefined;
      }
    | undefined;
  inApp?:
    | {
        title?: Template | undefined;
        body: Template;
        actionUrl?: Template | undefined;
        actionLabel?: Template | undefined;
        avatarUrl?: Template | undefined;
      }
    | undefined;
}

export interface AndesNotificationOptions extends AndesEmailOptions {
  /** Character limits for push. Default: title 65, body 240. */
  pushLimits?:
    { title?: number | undefined; body?: number | undefined } | undefined;
}

export interface AndesNotificationResult extends TemplateOutputResult {
  subject: string;
  html: string;
  /** The email's text alternative, or the `text` channel. */
  text: string;
  push: { title: string; body: string; url: string; imageUrl: string } | null;
  inApp: {
    title: string;
    html: string;
    text: string;
    actionUrl: string;
    actionLabel: string;
    avatarUrl: string;
  } | null;
}

function cut(value: string, max: number): string {
  const chars = Array.from(value.trim());
  return chars.length <= max
    ? chars.join('')
    : `${chars
        .slice(0, Math.max(0, max - 1))
        .join('')
        .trimEnd()}…`;
}

/**
 * Renders a notification for every channel it defines: the email (subject, HTML, text), push
 * (plain text cut to the limits, a safe URL), and in-app (escaped HTML and text). The missing
 * variables and warnings of all channels are merged.
 */
export function renderNotification(
  template: AndesNotificationTemplate,
  data: unknown,
  options: AndesNotificationOptions = {},
): AndesNotificationResult {
  const result: AndesNotificationResult = {
    subject: '',
    html: '',
    text: '',
    push: null,
    inApp: null,
    missing: [],
    warnings: [],
  };
  const values = context(data, options);
  const plain = (source: Template | undefined) => {
    if (source === undefined) {
      return '';
    }
    const rendered = render(source, values, options, 'text');
    merge(result, rendered);
    return rendered.output.trim();
  };
  const url = (source: Template | undefined) => {
    const value = plain(source);
    return value && isSafeUrl(value, options.urlPolicy) ? value : '';
  };
  if (template.email) {
    const email = renderEmailHtml(template.email, data, options);
    merge(result, email);
    result.subject = email.subject;
    result.html = email.html;
    result.text = email.text;
  }
  if (template.text !== undefined) {
    result.text = plain(template.text);
  }
  if (template.push) {
    const limits = { title: 65, body: 240, ...options.pushLimits };
    result.push = {
      title: cut(
        plain(template.push.title).split('\n').join(' '),
        present(limits.title),
      ),
      body: cut(plain(template.push.body), present(limits.body)),
      url: url(template.push.url),
      imageUrl: url(template.push.imageUrl),
    };
  }
  if (template.inApp) {
    const body = render(template.inApp.body, values, options, 'html');
    merge(result, body);
    result.inApp = {
      title: plain(template.inApp.title),
      html: body.output,
      text: htmlToText(body.output),
      actionUrl: url(template.inApp.actionUrl),
      actionLabel: plain(template.inApp.actionLabel),
      avatarUrl: url(template.inApp.avatarUrl),
    };
  }
  return result;
}

/* ----------------------------------------------------------------------------------- document */

export type AndesPageSize =
  'A3' | 'A4' | 'A5' | 'B5' | 'letter' | 'legal' | 'ledger';

export interface AndesDocumentTemplate {
  /** The document title (a plain-text template), also the PDF title when printed. */
  title?: Template | undefined;
  /** The content (an HTML template). */
  body: Template;
  /** Repeated at the top of every printed page (an HTML template). */
  header?: Template | undefined;
  /** Repeated at the bottom of every printed page (an HTML template). */
  footer?: Template | undefined;
  page?:
    | {
        size?: AndesPageSize | undefined;
        orientation?: 'portrait' | 'landscape' | undefined;
        /** A CSS length for all sides, or one per side. Default `18mm 16mm`. */
        margin?:
          | string
          | {
              top?: string | undefined;
              right?: string | undefined;
              bottom?: string | undefined;
              left?: string | undefined;
            }
          | undefined;
      }
    | undefined;
  /**
   * The page number in the page margin, `{page}` and `{pages}` replaced: e.g. `Page {page} of {pages}`.
   * Empty for none.
   */
  pageNumbers?: string | undefined;
  /** Extra CSS for the document (your own, trusted). */
  css?: string | undefined;
}

export interface AndesDocumentResult extends TemplateOutputResult {
  title: string;
  html: string;
}

function cssString(text: string): string {
  let out = '"';
  for (const ch of text) {
    out += ch === '"' || ch === '\\' ? `\\${ch}` : ch === '\n' ? ' ' : ch;
  }
  return `${out}"`;
}

/** `Page {page} of {pages}` as a CSS `content` value. */
function pageCounterContent(format: string): string {
  const parts: string[] = [];
  let rest = format;
  while (rest) {
    const page = rest.indexOf('{page}');
    const pages = rest.indexOf('{pages}');
    const next = [page, pages].filter((i) => i >= 0).sort((a, b) => a - b)[0];
    if (next === undefined) {
      parts.push(cssString(rest));
      break;
    }
    if (next > 0) {
      parts.push(cssString(rest.slice(0, next)));
    }
    if (next === pages) {
      parts.push('counter(pages)');
      rest = rest.slice(next + 7);
    } else {
      parts.push('counter(page)');
      rest = rest.slice(next + 6);
    }
  }
  return parts.join(' ');
}

function cssLength(value: string | undefined, fallback: string): string {
  return value && isSafeCssValue(value) ? value : fallback;
}

/**
 * A complete HTML document ready for the browser's print to PDF: `@page` size, orientation and
 * margins, a header and a footer repeated on every printed page, page numbers in the page margin,
 * table headers repeated across pages, rows kept whole, `.page-break` / `.keep-together` helpers,
 * and a paper-like look on screen. Values are escaped for where they land, like `renderHtml`.
 */
export function renderDocument(
  template: AndesDocumentTemplate,
  data: unknown,
  options: TemplateOutputOptions = {},
): AndesDocumentResult {
  const values = context(data, options);
  const brand = values['brand'] as AndesBrandVariables;
  const system = values['system'] as { locale: string; direction: string };
  const result: TemplateOutputResult = { missing: [], warnings: [] };
  const html = (source: Template | undefined) => {
    if (source === undefined) {
      return '';
    }
    const rendered = render(source, values, options, 'html');
    merge(result, rendered);
    return rendered.output;
  };
  const titleResult =
    template.title === undefined
      ? null
      : render(template.title, values, options, 'text');
  if (titleResult) {
    merge(result, titleResult);
  }
  const title = titleResult?.output.trim() ?? '';
  const header = html(template.header);
  const footer = html(template.footer);
  const body = html(template.body);
  const page = template.page ?? {};
  const size = ['A3', 'A4', 'A5', 'B5', 'letter', 'legal', 'ledger'].includes(
    page.size ?? '',
  )
    ? page.size
    : 'A4';
  const orientation =
    page.orientation === 'landscape' ? 'landscape' : 'portrait';
  const margin =
    typeof page.margin === 'object'
      ? [
          page.margin.top,
          page.margin.right,
          page.margin.bottom,
          page.margin.left,
        ]
          .map((v) => cssLength(v, '16mm'))
          .join(' ')
      : cssLength(page.margin, '18mm 16mm');
  const numbers = template.pageNumbers ?? '';
  const pageWidth: Record<string, [string, string]> = {
    A3: ['297mm', '420mm'],
    A4: ['210mm', '297mm'],
    A5: ['148mm', '210mm'],
    B5: ['176mm', '250mm'],
    letter: ['8.5in', '11in'],
    legal: ['8.5in', '14in'],
    ledger: ['11in', '17in'],
  };
  const [w, h] = present(pageWidth[size as string]);
  const screenWidth = orientation === 'landscape' ? h : w;
  const css = `
@page { size: ${size} ${orientation}; margin: ${margin};${numbers ? ` @bottom-center { content: ${pageCounterContent(numbers)}; font: 9pt ${brand.fontFamily}; color: ${brand.colors.muted}; }` : ''} }
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: ${brand.fontFamily}; font-size: 11pt; line-height: 1.5; color: ${brand.colors.text}; background: #ffffff; }
h1, h2, h3 { font-family: ${brand.headingFontFamily}; line-height: 1.25; margin: 0 0 0.5em; break-after: avoid; }
p { margin: 0 0 0.75em; orphans: 3; widows: 3; }
img { max-width: 100%; }
table { width: 100%; border-collapse: collapse; }
thead { display: table-header-group; }
tfoot { display: table-footer-group; }
tr, img, figure, .keep-together { break-inside: avoid; }
th, td { padding: 6px 8px; text-align: start; vertical-align: top; }
table.data th { border-bottom: 2px solid ${brand.colors.border}; font-size: 9pt; text-transform: uppercase; letter-spacing: 0.04em; color: ${brand.colors.muted}; }
table.data td { border-bottom: 1px solid ${brand.colors.border}; }
.num { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
.muted { color: ${brand.colors.muted}; }
.page-break { break-after: page; }
.page-break-before { break-before: page; }
.andes-doc-frame { width: 100%; border-collapse: collapse; }
.andes-doc-frame > thead > tr > td, .andes-doc-frame > tfoot > tr > td, .andes-doc-frame > tbody > tr > td { padding: 0; }
.andes-doc-header { padding-bottom: 6mm; }
.andes-doc-footer { padding-top: 6mm; font-size: 9pt; color: ${brand.colors.muted}; }
@media screen {
  html { background: ${brand.colors.background}; }
  body { width: ${screenWidth}; min-height: 100vh; margin: 24px auto; padding: 18mm 16mm; background: #ffffff; box-shadow: 0 1px 3px rgb(0 0 0 / 12%), 0 8px 24px rgb(0 0 0 / 8%); }
}
${(template.css ?? '').split('</').join('<\\/')}
`;
  const framed =
    header || footer
      ? `<table class="andes-doc-frame" role="presentation">${header ? `<thead><tr><td><div class="andes-doc-header">${header}</div></td></tr></thead>` : ''}${footer ? `<tfoot><tr><td><div class="andes-doc-footer">${footer}</div></td></tr></tfoot>` : ''}<tbody><tr><td>${body}</td></tr></tbody></table>`
      : body;
  const document = `<!DOCTYPE html>
<html lang="${escapeHtml(system.locale)}" dir="${escapeHtml(system.direction ?? templateDirection(system.locale))}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${css}</style>
</head>
<body>
${framed}
</body>
</html>`;
  return { title, html: document, ...result };
}

/* ------------------------------------------------------------------------------------ adapters */

/** A rendered document handed to an output adapter. */
export interface AndesRenderedDocument {
  title: string;
  /** The complete print-ready HTML. */
  html: string;
  /** The same content as plain text. */
  text: string;
  /** The data it was rendered with, including `brand` and `system`. */
  data: Readonly<Record<string, unknown>>;
}

/**
 * Turns a rendered document into another format: a PDF from a headless browser or a PDF library,
 * a DOCX from a word-processing library, a file to download. The engine stays free of those
 * dependencies; an application registers the adapter it needs.
 */
export interface TemplateOutputAdapter<TOutput> {
  /** A short id, e.g. `pdf`, `docx`, `html-file`. */
  readonly id: string;
  /** The media type of the output, e.g. `application/pdf`. */
  readonly mediaType: string;
  /** The file extension, without the dot. */
  readonly extension: string;
  convert(document: AndesRenderedDocument): TOutput | Promise<TOutput>;
}

/** Renders a document and passes it to an adapter. */
export async function renderDocumentWith<TOutput>(
  adapter: TemplateOutputAdapter<TOutput>,
  template: AndesDocumentTemplate,
  data: unknown,
  options: TemplateOutputOptions = {},
): Promise<{ output: TOutput; document: AndesDocumentResult }> {
  const document = renderDocument(template, data, options);
  const values = context(data, options);
  const output = await adapter.convert({
    title: document.title,
    html: document.html,
    text: htmlToText(document.html),
    data: values,
  });
  return { output, document };
}
