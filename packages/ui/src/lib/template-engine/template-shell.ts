/*
 * The documents around a rendered body: the email skeleton and the printable page. Whoever writes
 * the body (a template, or a visual editor) keeps its own paint; what mail clients and printing
 * engines need from the document itself is written here once.
 *
 * Every string is written as it comes: the caller has already escaped it for HTML.
 */

export interface AndesEmailDocumentParts {
  lang: string;
  dir: 'ltr' | 'rtl';
  title: string;
  /** More markup for the head (colour scheme, responsive rules). */
  head?: readonly string[] | undefined;
  /** The preview text inbox lists show after the subject, hidden in the message. */
  preheader?: string | undefined;
  /** The colour behind the column. */
  background: string;
  /** The column width in pixels. */
  width: number;
  /** The attributes of the column table: its classes and styles. */
  column: string;
  /** The table rows of the column. */
  rows: string;
}

/** Zero-width filler after the preview text, so a client does not go on reading into the body. */
const PREHEADER_FILLER = '&#847;&zwnj;&nbsp;'.repeat(20);

const PRESENTATION =
  'role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"';

/**
 * A complete HTML email: a full-width presentation table with a centred column. Clients that
 * ignore `max-width` get a table of fixed width around it.
 */
export function andesEmailDocument(parts: AndesEmailDocumentParts): string {
  const { background, preheader, width } = parts;
  return [
    '<!DOCTYPE html>',
    `<html lang="${parts.lang}" dir="${parts.dir}">`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta http-equiv="X-UA-Compatible" content="IE=edge">',
    '<meta name="x-apple-disable-message-reformatting">',
    `<title>${parts.title}</title>`,
    ...(parts.head ?? []),
    '</head>',
    `<body class="andes-email-bg" style="margin:0;padding:0;width:100%;background-color:${background}">`,
    preheader
      ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${background}">${preheader}${PREHEADER_FILLER}</div>`
      : '',
    `<table ${PRESENTATION} class="andes-email-bg" style="background-color:${background}"><tr><td align="center" style="padding:24px 12px">`,
    `<!--[if mso]><table role="presentation" width="${width}" align="center" border="0" cellpadding="0" cellspacing="0"><tr><td><![endif]-->`,
    `<table ${PRESENTATION} ${parts.column}>`,
    parts.rows,
    '</table>',
    '<!--[if mso]></td></tr></table><![endif]-->',
    '</td></tr></table>',
    '</body>',
    '</html>',
  ]
    .filter((line) => line !== '')
    .join('\n');
}

export interface AndesPrintDocumentParts {
  lang: string;
  dir: 'ltr' | 'rtl';
  title: string;
  /** The page rules and the styles of the content. */
  css: string;
  body: string;
  /** Repeated at the top of every printed page. */
  header?: string | undefined;
  /** Repeated at the bottom of every printed page. */
  footer?: string | undefined;
  /** The space between the content and the header or footer, a CSS length. */
  gap: string;
}

/*
 * Table header and footer groups are what every engine repeats on each page; rows and figures stay
 * whole, except the one row of the frame that holds the whole content.
 */
function printBase(gap: string): string {
  return `img { max-width: 100%; }
thead { display: table-header-group; }
tfoot { display: table-footer-group; }
table { page-break-inside: auto; }
tr, img, figure, .keep-together { break-inside: avoid; page-break-inside: avoid; }
.andes-doc-frame { width: 100%; border-collapse: collapse; }
.andes-doc-frame > thead > tr > td, .andes-doc-frame > tfoot > tr > td, .andes-doc-frame > tbody > tr > td { padding: 0; }
.andes-doc-frame > tbody > tr { break-inside: auto; page-break-inside: auto; }
.andes-doc-header { padding-bottom: ${gap}; }
.andes-doc-footer { padding-top: ${gap}; }`;
}

function repeated(
  group: 'thead' | 'tfoot',
  name: 'header' | 'footer',
  html: string | undefined,
): string {
  return html
    ? `<${group}><tr><td><div class="andes-doc-${name}">${html}</div></td></tr></${group}>`
    : '';
}

/** A complete HTML page for the browser's print to PDF, with a repeated header and footer. */
export function andesPrintDocument(parts: AndesPrintDocumentParts): string {
  const header = repeated('thead', 'header', parts.header);
  const footer = repeated('tfoot', 'footer', parts.footer);
  const body =
    header || footer
      ? `<table class="andes-doc-frame" role="presentation">${header}${footer}<tbody><tr><td>${parts.body}</td></tr></tbody></table>`
      : parts.body;
  return `<!DOCTYPE html>
<html lang="${parts.lang}" dir="${parts.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${parts.title}</title>
<style>${printBase(parts.gap)}
${parts.css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

/** A CSS string that cannot end the string, the line or the `<style>` element it is written in. */
function cssString(text: string): string {
  let out = '';
  for (const ch of text) {
    if (ch === '"' || ch === '\\') out += `\\${ch}`;
    else if (ch === '\n' || ch === '\r') out += ' ';
    else if (ch === '<') out += '\\3c ';
    else out += ch;
  }
  return `"${out}"`;
}

/**
 * The CSS `content` of a page margin box: the text, with each `page` and `pages` placeholder
 * turned into its counter.
 */
export function andesPageContent(
  text: string,
  placeholders: { page: string; pages: string } = {
    page: '{page}',
    pages: '{pages}',
  },
): string {
  /* The pieces between the separators, with `counter` in the place of each separator. */
  const between = (
    value: string,
    separator: string,
    counter: string,
    piece: (part: string) => string[],
  ) =>
    value
      .split(separator)
      .flatMap((part, i) => [...(i > 0 ? [counter] : []), ...piece(part)]);
  return between(text, placeholders.pages, 'counter(pages)', (part) =>
    between(part, placeholders.page, 'counter(page)', (literal) =>
      literal === '' ? [] : [cssString(literal)],
    ),
  ).join(' ');
}
