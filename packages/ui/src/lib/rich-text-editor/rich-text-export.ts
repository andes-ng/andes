/**
 * Output for sending and printing: email-safe HTML, a plain-text alternative, HTML with inline
 * styles, and a standalone page for print and PDF. Everything is written from the model (like
 * `andesRichTextToHtml`), so it holds only what the model holds; brand colours and fonts are
 * written as literal values, because most email clients drop `<style>` blocks and CSS custom
 * properties.
 *
 * The email layout is the one email clients render reliably: a full-width presentation table,
 * a centred column (600px unless asked) with a fluid `max-width`, one row per block, inline
 * styles, images with a `width` attribute and `display:block`, and buttons made of a table cell
 * with a background colour and a link inside it. Variables stay as `{{ tokens }}` and logic
 * markers as comments (`<!-- {{#if x}} -->`), so the result is the template the sending service
 * merges; call it on merged blocks to get the final message.
 */
import {
  AndesRichTextAlign,
  AndesRichTextBlock,
  AndesRichTextRun,
  atomToken,
  blockText,
  isDocumentEmpty,
  runsTemplateText,
  cellSpan,
  tableGrid,
  tableSize,
  tableWidths,
} from './rich-text-model';
import { andesRichTextEscapeToken, spacerHeight } from './rich-text-html';
import {
  andesTemplateClosers,
  andesTemplateMarkerToken,
} from './rich-text-template';
import {
  andesRichTextEscapeHtml,
  andesRichTextSanitizeColor,
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeLink,
} from './rich-text-url';
import {
  andesEmailDocument,
  andesPageContent,
  andesPrintDocument,
} from '../template-engine';
import { present } from './present';

/** A brand: what the brand blocks insert and what the exports write as literal styles. */
export interface AndesRichTextBrand {
  readonly name?: string | undefined;
  readonly logo?:
    | {
        readonly src: string;
        readonly alt?: string | undefined;
        readonly width?: number | undefined;
      }
    | undefined;
  readonly colors?:
    | {
        /** Buttons and accents. */
        readonly primary?: string | undefined;
        readonly secondary?: string | undefined;
        readonly text?: string | undefined;
        readonly muted?: string | undefined;
        /** Links (the primary colour when left out). */
        readonly link?: string | undefined;
        /** The page behind the email column. */
        readonly background?: string | undefined;
        /** The email column itself. */
        readonly canvas?: string | undefined;
        /** Extra swatches for the colour menus. */
        readonly palette?: readonly string[] | undefined;
      }
    | undefined;
  readonly fonts?:
    | {
        readonly body?: string | undefined;
        readonly heading?: string | undefined;
      }
    | undefined;
  readonly button?:
    | {
        readonly background?: string | undefined;
        readonly color?: string | undefined;
        /** Corner radius in pixels. */
        readonly radius?: number | undefined;
      }
    | undefined;
  /** The footer line (company, legal) the footer block writes. */
  readonly footer?: string | undefined;
  readonly address?: string | undefined;
  readonly social?:
    | readonly {
        readonly label: string;
        readonly href: string;
      }[]
    | undefined;
}

/** The brand values in effect, each with its default. */
export interface AndesRichTextBrandTokens {
  readonly primary: string;
  readonly text: string;
  readonly muted: string;
  readonly link: string;
  readonly background: string;
  readonly canvas: string;
  readonly border: string;
  readonly bodyFont: string;
  readonly headingFont: string;
  readonly buttonBackground: string;
  readonly buttonColor: string;
  readonly buttonRadius: number;
}

/** A font list safe to write inside a double-quoted `style` attribute. */
function fontStack(font: string | undefined, fallback: string): string {
  const clean = (font ?? '').replace(/[^A-Za-z0-9 ,'-]/g, '').trim();
  return clean === '' ? fallback : clean.replace(/"/g, "'");
}

const SYSTEM_FONTS =
  "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function andesRichTextBrandTokens(
  brand: AndesRichTextBrand | null | undefined,
): AndesRichTextBrandTokens {
  const color = (value: string | undefined, fallback: string) =>
    andesRichTextSanitizeColor(value) ?? fallback;
  const primary = color(brand?.colors?.primary, '#2563eb');
  return {
    primary,
    text: color(brand?.colors?.text, '#1f2937'),
    muted: color(brand?.colors?.muted, '#6b7280'),
    link: color(brand?.colors?.link, primary),
    background: color(brand?.colors?.background, '#f3f4f6'),
    canvas: color(brand?.colors?.canvas, '#ffffff'),
    border: '#e5e7eb',
    bodyFont: fontStack(brand?.fonts?.body, SYSTEM_FONTS),
    headingFont: fontStack(
      brand?.fonts?.heading ?? brand?.fonts?.body,
      SYSTEM_FONTS,
    ),
    buttonBackground: color(brand?.button?.background, primary),
    buttonColor: color(brand?.button?.color, '#ffffff'),
    buttonRadius: Math.max(0, Math.min(brand?.button?.radius ?? 6, 40)),
  };
}

export interface AndesRichTextExportOptions {
  readonly brand?: AndesRichTextBrand | null | undefined;
  /** Links open in a new tab. Default `true`. */
  readonly newTabLinks?: boolean | undefined;
  /** Rewrites every image source (make it absolute, or a `cid:` reference). */
  readonly imageUrl?: ((src: string) => string) | undefined;
}

export interface AndesRichTextEmailOptions extends AndesRichTextExportOptions {
  /** The `<title>`, usually the subject. */
  readonly title?: string | undefined;
  /** The preview text inbox lists show after the subject (hidden in the message). */
  readonly preheader?: string | undefined;
  /** The column width in pixels. Default 600. */
  readonly width?: number | undefined;
  /** Adds the colour-scheme meta and dark-mode rules for clients that honour them. */
  readonly darkMode?: boolean | undefined;
  /** The `lang` and `dir` of the message. */
  readonly lang?: string | undefined;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** The header (logo bar, "view in browser") and footer (legal, unsubscribe) regions. */
  readonly header?: readonly AndesRichTextBlock[] | undefined;
  readonly footer?: readonly AndesRichTextBlock[] | undefined;
}

// ---------------------------------------------------------------- inline pieces

function css(
  declarations: readonly (string | false | undefined | null)[],
): string {
  return declarations.filter((d): d is string => !!d).join(';');
}

function attrValue(text: string): string {
  return andesRichTextEscapeToken(text).replace(/"/g, '&quot;');
}

function linkOpen(
  href: string,
  style: string,
  options: AndesRichTextExportOptions,
): string {
  const target =
    options.newTabLinks === false
      ? ''
      : ' target="_blank" rel="noopener noreferrer"';
  return `<a href="${attrValue(href)}"${target} style="${style}">`;
}

function runHtml(
  run: AndesRichTextRun,
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
): string {
  let html = run.atom
    ? andesRichTextEscapeToken(atomToken(run.atom))
    : andesRichTextEscapeHtml(run.text).replace(/\n/g, '<br>');
  const styles = css([
    run.marks.includes('bold') && 'font-weight:bold',
    run.marks.includes('italic') && 'font-style:italic',
    run.marks.includes('underline') && run.marks.includes('strike')
      ? 'text-decoration:underline line-through'
      : run.marks.includes('underline')
        ? 'text-decoration:underline'
        : run.marks.includes('strike') && 'text-decoration:line-through',
    run.marks.includes('code') &&
      "font-family:Menlo, Consolas, 'Courier New', monospace;font-size:90%;background-color:#f3f4f6;padding:1px 4px;border-radius:3px",
    !!run.fontSize && `font-size:${run.fontSize}px`,
    run.color && `color:${run.color}`,
    run.highlight && `background-color:${run.highlight}`,
  ]);
  if (styles) {
    const surface = run.marks.includes('code')
      ? ' class="andes-email-surface"'
      : run.highlight
        ? ' class="andes-email-highlight"'
        : '';
    html = `<span${surface} style="${styles}">${html}</span>`;
  }
  const href = run.href ? andesRichTextSanitizeLink(run.href) : null;
  if (href) {
    html = `${linkOpen(href, css([`color:${run.color ?? tokens.link}`, 'text-decoration:underline']), options)}${html}</a>`;
  }
  return html;
}

function inline(
  runs: readonly AndesRichTextRun[],
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
): string {
  // A link split over several runs is written as one link per run: harmless in every client.
  return runs.map((run) => runHtml(run, tokens, options)).join('');
}

function textAlign(align: AndesRichTextAlign | undefined): string | undefined {
  return align && align !== 'left' ? `text-align:${align}` : undefined;
}

const HEADING_SIZES = { 1: 28, 2: 22, 3: 18 } as const;

function imageSrc(
  src: string,
  options: AndesRichTextExportOptions,
): string | null {
  const safe = andesRichTextSanitizeImageSrc(src);
  if (safe === null) return null;
  return options.imageUrl ? options.imageUrl(safe) : safe;
}

/** Indentation, spacing and page-break styles of a paragraph or heading. */
function layoutStyles(block: AndesRichTextBlock): (string | undefined)[] {
  const indent = (block.indent ?? 0) * 2;
  return [
    indent > 0 && !block.hanging ? `margin-left:${indent}em` : undefined,
    block.hanging ? `padding-left:${indent + 2}em;text-indent:-2em` : undefined,
    block.spaceBefore !== undefined
      ? `margin-top:${block.spaceBefore}px`
      : undefined,
    block.spaceAfter !== undefined
      ? `margin-bottom:${block.spaceAfter}px`
      : undefined,
    block.keepNext ? 'break-after:avoid;page-break-after:avoid' : undefined,
    block.breakBefore
      ? 'break-before:page;page-break-before:always'
      : undefined,
  ];
}

/** A callout's surface and thin line, light and dark. */
const TONES = {
  neutral: ['#f3f4f6', '#e5e7eb', '#1f2937', '#374151'],
  info: ['#eff6ff', '#bfdbfe', '#172554', '#1e3a8a'],
  success: ['#f0fdf4', '#bbf7d0', '#052e16', '#14532d'],
  warning: ['#fffbeb', '#fde68a', '#451a03', '#78350f'],
  danger: ['#fef2f2', '#fecaca', '#450a0a', '#7f1d1d'],
} as const;

/**
 * A callout is a one-cell table: clients that ignore padding, background and radius on a
 * paragraph still honour `bgcolor`, the cell's padding and its border.
 */
function calloutHtml(
  tone: keyof typeof TONES,
  content: string,
  frame: readonly (string | undefined)[],
): string {
  const [background, line] = TONES[tone];
  return `<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="${css(['width:100%', 'margin:0 0 16px', 'border-collapse:separate', 'border-spacing:0', ...frame])}"><tr><td class="andes-email-callout andes-email-callout-${tone}" bgcolor="${background}" style="${css([`background-color:${background}`, `border:1px solid ${line}`, 'border-radius:6px', 'padding:12px 16px'])}">${content}</td></tr></table>`;
}

/**
 * The dark colour scheme of an email, as CSS rules. One source for the message itself and for
 * the editor's preview: every surface the message paints light gets a dark one, so the light
 * text stays readable.
 */
export function andesRichTextEmailDarkRules(): string {
  const canvas = '.andes-email-canvas';
  const text = ['p', 'li', 'h1', 'h2', 'h3', 'td', 'th']
    .map((tag) => `${canvas} ${tag}`)
    .join(',');
  return [
    '.andes-email-bg{background-color:#0b0f19 !important}',
    `${canvas}{background-color:#111827 !important}`,
    `${text}{color:#e5e7eb !important}`,
    `${canvas} td,${canvas} th{border-color:#374151 !important}`,
    '.andes-email-th{background-color:#1f2937 !important}',
    '.andes-email-surface{background-color:#1f2937 !important;color:#e5e7eb !important}',
    '.andes-email-highlight{color:#111827 !important}',
    ...Object.entries(TONES).map(
      ([tone, [, , background, line]]) =>
        `.andes-email-callout-${tone}{background-color:${background} !important;border-color:${line} !important}`,
    ),
  ].join('');
}

function signatureHtml(
  block: AndesRichTextBlock,
  tokens: AndesRichTextBrandTokens,
): string {
  const sig = block.signature;
  if (!sig) return '';
  const align = sig.align ?? 'left';
  const line =
    sig.line === 'none'
      ? ''
      : `<div style="${css([`border-top:1px ${sig.line === 'dashed' ? 'dashed' : 'solid'} ${tokens.text}`, 'width:220px', 'max-width:100%', align === 'center' && 'margin:0 auto', align === 'right' && 'margin:0 0 0 auto', 'height:0', 'font-size:0', 'line-height:0'])}">&nbsp;</div>`;
  const src = sig.image ? andesRichTextSanitizeImageSrc(sig.image) : null;
  const image = src
    ? `<img src="${attrValue(src)}" alt="" height="48" style="${css(['display:block', 'height:48px', 'width:auto', 'border:0', align === 'center' && 'margin:0 auto', align === 'right' && 'margin:0 0 0 auto'])}">`
    : `<div style="height:40px;line-height:40px;font-size:1px">&nbsp;</div>`;
  const text = (value: string | undefined, extra: string) =>
    value
      ? `<p style="${css(['margin:4px 0 0', `font-family:${tokens.bodyFont}`, 'font-size:14px', 'line-height:1.4', `color:${tokens.text}`, `text-align:${align}`, extra])}">${andesRichTextEscapeToken(value)}</p>`
      : '';
  return `<div style="margin:0 0 16px">${image}${line}${text(sig.name, 'font-weight:bold')}${text(sig.role, `color:${tokens.muted}`)}${text(sig.date, `color:${tokens.muted}`)}</div>`;
}

/** A table of contents: the headings, one per line, indented by level. */
function tocHtml(
  blocks: readonly AndesRichTextBlock[],
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
): string {
  const items = blocks
    .filter((b) => b.type === 'heading')
    .map(
      (b) =>
        `<li style="${css(['margin:0 0 4px', `padding-left:${((b.level ?? 1) - 1) * 16}px`, `font-family:${tokens.bodyFont}`, 'font-size:15px', `color:${tokens.text}`, 'list-style:none'])}">${inline(b.runs, tokens, options)}</li>`,
    );
  return `<ul style="margin:0 0 16px;padding:0">${items.join('')}</ul>`;
}

/**
 * A columns row: side by side (a presentation table in email, whose cells stack on phones; a
 * flex row elsewhere), each column written like a small document of its own.
 */
function columnsHtml(
  group: readonly AndesRichTextBlock[],
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
  closers: Map<string, 'if' | 'each'>,
  email: boolean,
): string {
  const region = present(group[0]).region;
  if (!region) return '';
  const cols = region.cols;
  const widths = region.widths ?? new Array(cols).fill(100 / cols);
  const gap = region.gap ?? 24;
  const valign = region.valign ?? 'top';
  const columns = Array.from({ length: cols }, (_, c) =>
    renderSequence(
      group
        .filter((b) => b.region?.col === c)
        .map((b) => {
          const copy = { ...b };
          delete (copy as { region?: unknown | undefined }).region;
          return copy as AndesRichTextBlock;
        }),
      tokens,
      options,
      closers,
      email,
    ),
  );
  const border = region.border
    ? `border:1px solid ${tokens.border};padding:12px;border-radius:6px`
    : undefined;
  if (email) {
    return `<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px"><tr>${columns
      .map(
        (html, c) =>
          `<td class="andes-email-col" width="${Math.round(widths[c])}%" valign="${valign}" style="${css([`width:${Math.round(widths[c])}%`, `vertical-align:${valign}`, c > 0 && `padding-left:${gap / 2}px`, c < cols - 1 && `padding-right:${gap / 2}px`, border])}">${html || '&nbsp;'}</td>`,
      )
      .join('')}</tr></table>`;
  }
  const align =
    valign === 'middle'
      ? 'center'
      : valign === 'bottom'
        ? 'flex-end'
        : 'flex-start';
  return `<div style="${css(['display:flex', 'flex-wrap:wrap', `gap:${gap}px`, `align-items:${align}`, 'margin:0 0 16px'])}">${columns
    .map(
      (html, c) =>
        `<div style="${css([`flex:${widths[c]} 1 0`, 'min-width:12rem', border])}">${html}</div>`,
    )
    .join('')}</div>`;
}

function renderSequence(
  blocks: readonly AndesRichTextBlock[],
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
  closers: Map<string, 'if' | 'each'>,
  email: boolean,
): string {
  let html = '';
  for (let i = 0; i < blocks.length;) {
    const part = blockHtml(blocks, i, tokens, options, closers, email);
    html += part.html;
    i = part.next;
  }
  return html;
}

/** One block (or a whole table / list / columns row) as inline-styled HTML, for both outputs. */
function blockHtml(
  blocks: readonly AndesRichTextBlock[],
  i: number,
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
  closers: Map<string, 'if' | 'each'>,
  email: boolean,
): { html: string; next: number } {
  const block = present(blocks[i]);
  if (block.region) {
    let end = i;
    while (
      end < blocks.length &&
      present(blocks[end]).region?.id === block.region.id
    )
      end += 1;
    return {
      html: columnsHtml(blocks.slice(i, end), tokens, options, closers, email),
      next: end,
    };
  }
  const base = css([
    'margin:0 0 16px',
    `font-family:${tokens.bodyFont}`,
    'font-size:16px',
    'line-height:1.6',
    `color:${tokens.text}`,
  ]);
  switch (block.type) {
    case 'paragraph':
      return {
        html: block.tone
          ? calloutHtml(
              block.tone,
              `<p style="${css([base, 'margin:0', textAlign(block.align)])}">${inline(block.runs, tokens, options) || '&nbsp;'}</p>`,
              layoutStyles(block),
            )
          : `<p style="${css([base, textAlign(block.align), ...layoutStyles(block)])}">${inline(block.runs, tokens, options) || '&nbsp;'}</p>`,
        next: i + 1,
      };
    case 'signature':
      return { html: signatureHtml(block, tokens), next: i + 1 };
    case 'toc':
      return { html: tocHtml(blocks, tokens, options), next: i + 1 };
    case 'heading': {
      const level = block.level ?? 1;
      return {
        html: `<h${level} style="${css([
          'margin:0 0 12px',
          `font-family:${tokens.headingFont}`,
          `font-size:${HEADING_SIZES[level]}px`,
          'line-height:1.3',
          'font-weight:bold',
          `color:${tokens.text}`,
          textAlign(block.align),
          ...layoutStyles(block),
        ])}">${inline(block.runs, tokens, options)}</h${level}>`,
        next: i + 1,
      };
    }
    case 'quote': {
      let end = i;
      const parts: string[] = [];
      while (end < blocks.length && present(blocks[end]).type === 'quote') {
        parts.push(
          `<p style="${css(['margin:0 0 8px', `font-family:${tokens.bodyFont}`, 'font-size:16px', 'line-height:1.6', `color:${tokens.muted}`])}">${inline(present(blocks[end]).runs, tokens, options)}</p>`,
        );
        end += 1;
      }
      return {
        html: `<blockquote style="${css(['margin:0 0 16px', 'padding:4px 0 4px 16px', `border-left:3px solid ${tokens.border}`])}">${parts.join('')}</blockquote>`,
        next: end,
      };
    }
    case 'code':
      return {
        html: `<pre class="andes-email-surface" style="${css(['margin:0 0 16px', 'padding:12px 16px', 'background-color:#f3f4f6', 'border-radius:6px', "font-family:Menlo, Consolas, 'Courier New', monospace", 'font-size:14px', 'line-height:1.5', 'white-space:pre-wrap', `color:${tokens.text}`])}">${andesRichTextEscapeHtml(runsTemplateText(block.runs))}</pre>`,
        next: i + 1,
      };
    case 'list-item': {
      let end = i;
      let html = '';
      const open: string[] = [];
      while (end < blocks.length && present(blocks[end]).type === 'list-item') {
        const item = present(blocks[end]);
        const depth = item.depth ?? 0;
        while (open.length > depth + 1) html += `</${open.pop()}>`;
        if (open.length < depth + 1) {
          const tag = item.list === 'ordered' ? 'ol' : 'ul';
          html += `<${tag} style="${css(['margin:0 0 16px', 'padding:0 0 0 24px', item.list === 'task' && 'list-style:none'])}">`;
          open.push(tag);
        }
        const box =
          item.list === 'task'
            ? `${item.checked ? '&#9745;' : '&#9744;'}&nbsp;`
            : '';
        html += `<li style="${css([`font-family:${tokens.bodyFont}`, 'font-size:16px', 'line-height:1.6', `color:${tokens.text}`, 'margin:0 0 4px'])}">${box}${inline(item.runs, tokens, options)}</li>`;
        end += 1;
      }
      while (open.length > 0) html += `</${open.pop()}>`;
      return { html, next: end };
    }
    case 'divider':
      return {
        html: email
          ? `<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td style="${css(['padding:8px 0 24px'])}"><div style="${css([`border-top:1px solid ${tokens.border}`, 'font-size:0', 'line-height:0'])}">&nbsp;</div></td></tr></table>`
          : `<hr style="${css(['border:0', `border-top:1px solid ${tokens.border}`, 'margin:8px 0 24px'])}">`,
        next: i + 1,
      };
    case 'image': {
      const image = block.image;
      const src = image ? imageSrc(image.src, options) : null;
      if (!image || src === null) return { html: '', next: i + 1 };
      const align = image.align ?? 'center';
      const width = image.width ? Math.round(image.width) : undefined;
      let img = `<img src="${attrValue(src)}" alt="${andesRichTextEscapeHtml(image.alt)}"${width ? ` width="${width}"` : ''} style="${css(
        [
          'display:block',
          'border:0',
          'outline:none',
          'height:auto',
          align === 'full'
            ? 'width:100%'
            : width
              ? `width:${width}px`
              : undefined,
          'max-width:100%',
          align === 'center' && 'margin:0 auto',
          align === 'right' && 'margin:0 0 0 auto',
        ],
      )}">`;
      const href = image.href ? andesRichTextSanitizeLink(image.href) : null;
      if (href)
        img = `${linkOpen(href, 'text-decoration:none', options)}${img}</a>`;
      const caption = image.caption
        ? `<p style="${css(['margin:8px 0 0', `font-family:${tokens.bodyFont}`, 'font-size:13px', 'line-height:1.4', `color:${tokens.muted}`, `text-align:${align === 'right' ? 'right' : align === 'left' ? 'left' : 'center'}`])}">${andesRichTextEscapeHtml(image.caption)}</p>`
        : '';
      const floatStyle =
        align === 'float-left'
          ? 'float:left;margin:0 16px 8px 0'
          : align === 'float-right'
            ? 'float:right;margin:0 0 8px 16px'
            : 'margin:0 0 16px';
      return {
        html: `<div style="${floatStyle}">${img}${caption}</div>`,
        next: i + 1,
      };
    }
    case 'table-cell': {
      let end = i;
      while (
        end + 1 < blocks.length &&
        present(blocks[end + 1]).cell?.table === block.cell?.table
      )
        end += 1;
      return {
        html: tableHtml(blocks.slice(i, end + 1), tokens, options),
        next: end + 1,
      };
    }
    case 'template':
      return {
        html: block.template
          ? `<!-- ${andesTemplateMarkerToken(block.template, closers.get(block.id)).split('--').join('- -')} -->`
          : '',
        next: i + 1,
      };
    case 'button': {
      const button = block.button;
      if (!button) return { html: '', next: i + 1 };
      const href = andesRichTextSanitizeLink(button.href) ?? '#';
      const bg =
        andesRichTextSanitizeColor(button.color) ?? tokens.buttonBackground;
      const fg =
        andesRichTextSanitizeColor(button.textColor) ?? tokens.buttonColor;
      const align = button.align ?? 'center';
      const link = `${linkOpen(href, css(['display:inline-block', 'padding:12px 24px', `font-family:${tokens.bodyFont}`, 'font-size:16px', 'font-weight:bold', 'line-height:1.2', `color:${fg}`, 'text-decoration:none', `border-radius:${tokens.buttonRadius}px`]), options)}${andesRichTextEscapeToken(button.label)}</a>`;
      return {
        html: `<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="${align}" style="margin:0 ${align === 'right' ? '0' : 'auto'} 16px ${align === 'left' ? '0' : 'auto'}"><tr><td bgcolor="${bg}" style="${css([`background-color:${bg}`, `border-radius:${tokens.buttonRadius}px`])}">${link}</td></tr></table>`,
        next: i + 1,
      };
    }
    case 'spacer':
      return {
        html: `<div style="${css([`height:${spacerHeight(block)}px`, `line-height:${spacerHeight(block)}px`, 'font-size:1px'])}">&nbsp;</div>`,
        next: i + 1,
      };
    case 'page-break':
      return {
        html: email
          ? ''
          : '<div style="break-after:page;page-break-after:always"></div>',
        next: i + 1,
      };
    case 'social': {
      const links = (block.social ?? [])
        .map((item) => {
          const href = andesRichTextSanitizeLink(item.href);
          return href
            ? `${linkOpen(href, css([`color:${tokens.link}`, 'text-decoration:none', 'font-weight:bold']), options)}${andesRichTextEscapeHtml(item.label)}</a>`
            : '';
        })
        .filter((html) => html !== '');
      return {
        html: `<p style="${css([base, 'font-size:14px', `text-align:${block.align ?? 'center'}`])}">${links.join('&nbsp;&nbsp;&middot;&nbsp;&nbsp;')}</p>`,
        next: i + 1,
      };
    }
  }
}

function tableHtml(
  cells: readonly AndesRichTextBlock[],
  tokens: AndesRichTextBrandTokens,
  options: AndesRichTextExportOptions,
): string {
  const rows = tableGrid(cells).map((row) =>
    row.filter((cell): cell is AndesRichTextBlock => !!cell),
  );
  const widths = tableWidths(cells);
  const cols = tableSize(cells).cols;
  let html = `<table role="table" width="100%" border="0" cellpadding="0" cellspacing="0" style="${css(['width:100%', 'border-collapse:separate', 'border-spacing:0', `border:1px solid ${tokens.border}`, 'border-radius:6px', 'margin:0 0 16px'])}">`;
  rows.forEach((row, r) => {
    const each = row[0]?.cell?.each;
    if (each) html += `<!-- {{#each ${each.split('--').join('- -')}}} -->`;
    html += '<tr>';
    row.forEach((cell) => {
      const c = cell.cell?.col ?? 0;
      const colspan = cellSpan(cell.cell?.colspan) ?? 1;
      const rowspan = cellSpan(cell.cell?.rowspan) ?? 1;
      const covered = widths.slice(c, c + colspan);
      const width = covered.every((w) => w)
        ? covered.reduce<number>((sum, w) => sum + (w ?? 0), 0)
        : 0;
      const header = !!cell.cell?.header;
      const tag = header ? 'th' : 'td';
      const lastColumn = c + colspan === cols;
      const lastRow = r + rowspan === rows.length;
      const spans = `${colspan > 1 ? ` colspan="${colspan}"` : ''}${rowspan > 1 ? ` rowspan="${rowspan}"` : ''}`;
      html += `<${tag}${header ? ' scope="col" class="andes-email-th"' : ''}${spans}${width ? ` width="${Math.round(width)}%"` : ''} style="${css(
        [
          'padding:8px 12px',
          !lastColumn && `border-right:1px solid ${tokens.border}`,
          !lastRow && `border-bottom:1px solid ${tokens.border}`,
          r === 0 && c === 0 && 'border-top-left-radius:5px',
          r === 0 && lastColumn && 'border-top-right-radius:5px',
          lastRow && c === 0 && 'border-bottom-left-radius:5px',
          lastRow && lastColumn && 'border-bottom-right-radius:5px',
          `font-family:${tokens.bodyFont}`,
          'font-size:14px',
          'line-height:1.5',
          `color:${tokens.text}`,
          'vertical-align:top',
          `text-align:${cell.align ?? 'left'}`,
          header && 'font-weight:bold',
          header && 'background-color:#f9fafb',
        ],
      )}">${inline(cell.runs, tokens, options) || '&nbsp;'}</${tag}>`;
    });
    html += '</tr>';
    if (each) html += '<!-- {{/each}} -->';
  });
  return `${html}</table>`;
}

/** The blocks as HTML with every style written inline (no classes, no `<style>`). */
export function andesRichTextToInlineHtml(
  blocks: readonly AndesRichTextBlock[],
  options: AndesRichTextExportOptions = {},
): string {
  if (isDocumentEmpty(blocks)) return '';
  const tokens = andesRichTextBrandTokens(options.brand);
  const closers = andesTemplateClosers(blocks);
  let html = '';
  for (let i = 0; i < blocks.length;) {
    const part = blockHtml(blocks, i, tokens, options, closers, false);
    html += part.html;
    i = part.next;
  }
  return html;
}

/**
 * The blocks as a complete email: a doctype, the head email clients expect, the preheader, and
 * the content in a centred, fluid column of presentation tables with inline styles.
 */
export function andesRichTextToEmailHtml(
  blocks: readonly AndesRichTextBlock[],
  options: AndesRichTextEmailOptions = {},
): string {
  const tokens = andesRichTextBrandTokens(options.brand);
  const width = Math.max(320, Math.min(Math.round(options.width ?? 600), 1200));
  const closers = andesTemplateClosers(blocks);
  const rows: string[] = [];
  const region = (
    part: readonly AndesRichTextBlock[] | undefined,
    name: string,
  ) => {
    if (!part || isDocumentEmpty(part)) return;
    rows.push(
      `<tr><td class="andes-email-${name}" style="${css(['padding:0 32px'])}">${renderSequence(part, tokens, options, andesTemplateClosers(part), true)}</td></tr>`,
    );
  };
  region(options.header, 'header');
  for (let i = 0; i < blocks.length;) {
    const block = present(blocks[i]);
    const part = blockHtml(blocks, i, tokens, options, closers, true);
    if (block.type === 'template') {
      rows.push(part.html);
    } else if (part.html !== '') {
      rows.push(
        `<tr><td class="andes-email-cell" style="${css(['padding:0 32px'])}">${part.html}</td></tr>`,
      );
    }
    i = part.next;
  }
  region(options.footer, 'footer');
  const head = [
    options.darkMode
      ? `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>@media (prefers-color-scheme: dark){${andesRichTextEmailDarkRules()}}</style>`
      : '',
    '<style>@media only screen and (max-width:620px){.andes-email-col{display:block !important;width:100% !important;padding-left:0 !important;padding-right:0 !important}}</style>',
    '<!--[if mso]><style>table,td,h1,h2,h3,p,a{font-family:Arial,sans-serif !important}</style><![endif]-->',
  ].filter((line) => line !== '');
  return andesEmailDocument({
    lang: (options.lang ?? 'en').replace(/[^A-Za-z-]/g, '') || 'en',
    dir: options.dir === 'rtl' ? 'rtl' : 'ltr',
    title: andesRichTextEscapeToken(options.title ?? ''),
    head,
    preheader: andesRichTextEscapeToken(options.preheader ?? ''),
    background: tokens.background,
    width,
    column: `class="andes-email-canvas" style="${css(['width:100%', `max-width:${width}px`, `background-color:${tokens.canvas}`, 'border-radius:8px'])}"`,
    rows: [
      '<tr><td style="height:32px;line-height:32px;font-size:1px">&nbsp;</td></tr>',
      ...rows,
      '<tr><td style="height:16px;line-height:16px;font-size:1px">&nbsp;</td></tr>',
    ].join('\n'),
  });
}

export interface AndesRichTextPage {
  /** `a4` (210 x 297 mm, the default), `letter` (8.5 x 11 in), or a custom size in mm. */
  readonly size?:
    | 'a4'
    | 'letter'
    | { readonly width: number; readonly height: number }
    | undefined;
  readonly orientation?: 'portrait' | 'landscape' | undefined;
  /** Margins in millimetres. Default 20 on every side. */
  readonly margins?:
    | {
        readonly top?: number | undefined;
        readonly right?: number | undefined;
        readonly bottom?: number | undefined;
        readonly left?: number | undefined;
      }
    | undefined;
  /** Text repeated at the top of every printed page. */
  readonly header?: string | undefined;
  /** Text repeated at the bottom of every printed page; `{page}` and `{pages}` are numbers. */
  readonly footer?: string | undefined;
}

/** The page number tokens, as a header or a footer writes them. */
const PAGE_TOKENS = {
  page: '{{ system.page }}',
  pages: '{{ system.pages }}',
};

/** The page size in millimetres. */
export function andesRichTextPageSize(
  page: AndesRichTextPage | null | undefined,
): {
  width: number;
  height: number;
} {
  const size = page?.size ?? 'a4';
  const base =
    size === 'letter'
      ? { width: 215.9, height: 279.4 }
      : size === 'a4'
        ? { width: 210, height: 297 }
        : {
            width: Math.max(50, Math.min(size.width, 2000)),
            height: Math.max(50, Math.min(size.height, 3000)),
          };
  return page?.orientation === 'landscape'
    ? { width: base.height, height: base.width }
    : base;
}

export function andesRichTextPageMargins(
  page: AndesRichTextPage | null | undefined,
) {
  const m = page?.margins ?? {};
  const fit = (value: number | undefined) =>
    Math.max(0, Math.min(value ?? 20, 100));
  return {
    top: fit(m.top),
    right: fit(m.right),
    bottom: fit(m.bottom),
    left: fit(m.left),
  };
}

/**
 * A standalone page for printing or saving as PDF: the page size and margins as `@page` rules,
 * the header and footer in the page margins (with page numbers), and the content with inline
 * styles. Page break blocks start a new page.
 */
export function andesRichTextToPrintHtml(
  blocks: readonly AndesRichTextBlock[],
  options: AndesRichTextExportOptions & {
    readonly page?: AndesRichTextPage | null | undefined;
    readonly title?: string | undefined;
    readonly lang?: string | undefined;
    readonly dir?: 'ltr' | 'rtl' | undefined;
    /** The header and footer of every page (rich content), merged already. */
    readonly header?: readonly AndesRichTextBlock[] | undefined;
    readonly footer?: readonly AndesRichTextBlock[] | undefined;
    /** A different header and footer for the first page (printed as text, see below). */
    readonly firstHeader?: readonly AndesRichTextBlock[] | null | undefined;
    readonly firstFooter?: readonly AndesRichTextBlock[] | null | undefined;
    /** Whether the printing engine draws `@page` margin boxes. Default `false`. */
    readonly marginBoxes?: boolean | undefined;
  } = {},
): string {
  const size = andesRichTextPageSize(options.page);
  const margins = andesRichTextPageMargins(options.page);
  const lang = (options.lang ?? 'en').replace(/[^A-Za-z-]/g, '') || 'en';
  const tokens = andesRichTextBrandTokens(options.brand);
  /*
   * A header or a footer repeats on every printed page in two ways, and each block takes the
   * one that keeps it visible everywhere:
   * - blocks with a page number (`{{ system.page }}`, `{{ system.pages }}`) need the page
   *   counters, which only the page margin boxes (`@top-center`, `@bottom-center`) have;
   * - every other block (logo, colours, columns, legal text) goes in a table header and footer
   *   group around the content, which every engine repeats.
   * A different first page can only be drawn with margin boxes, as text: where the engine has
   * them the whole region goes there, elsewhere the common header and footer stay on page one.
   */
  const marginText = (region: readonly AndesRichTextBlock[]) =>
    isDocumentEmpty(region)
      ? ''
      : andesRichTextToPlainText(region).replace(/\s*\n+\s*/g, '   ');
  const numbered = (block: AndesRichTextBlock) =>
    andesRichTextToPlainText([block]).includes('{{ system.page');
  const first =
    options.firstHeader !== undefined || options.firstFooter !== undefined;
  const allInBoxes = first && !!options.marginBoxes;
  const boxed = (region: readonly AndesRichTextBlock[] | null | undefined) =>
    marginText(allInBoxes ? (region ?? []) : (region ?? []).filter(numbered));
  const repeated = (region: readonly AndesRichTextBlock[] | undefined) => {
    const plain = allInBoxes
      ? []
      : (region ?? []).filter((block) => !numbered(block));
    return isDocumentEmpty(plain)
      ? ''
      : andesRichTextToInlineHtml(plain, options);
  };
  const box = (where: string, text: string) =>
    text
      ? `@${where}{content:${andesPageContent(text, PAGE_TOKENS)};font:10px sans-serif;color:${tokens.muted}}`
      : '';
  const legacyFooter = (options.page?.footer ?? '')
    .split('{page}')
    .join('{{ system.page }}')
    .split('{pages}')
    .join('{{ system.pages }}');
  const headerBox = options.header
    ? boxed(options.header)
    : (options.page?.header ?? '');
  const footerBox = options.footer ? boxed(options.footer) : legacyFooter;
  const pageRule = `@page{size:${size.width}mm ${size.height}mm;margin:${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;${box('top-center', headerBox)}${box('bottom-center', footerBox)}}`;
  const firstBox = (where: string, text: string, common: string) =>
    text ? box(where, text) : common ? `@${where}{content:none}` : '';
  const firstRule = first
    ? `@page :first{${firstBox('top-center', boxed(options.firstHeader ?? options.header), headerBox)}${firstBox('bottom-center', boxed(options.firstFooter ?? options.footer), footerBox)}}`
    : '';
  const richHeader = repeated(options.header);
  const richFooter = repeated(options.footer);
  const content = andesRichTextToInlineHtml(blocks, options);
  return andesPrintDocument({
    lang,
    dir: options.dir === 'rtl' ? 'rtl' : 'ltr',
    title: andesRichTextEscapeHtml(options.title ?? ''),
    css: `${pageRule}${firstRule}body{margin:0}`,
    header: richHeader,
    footer: richFooter,
    body: content,
    gap: '8mm',
  });
}

/** The email header and footer a brand suggests (an editable starting point). */
export function andesRichTextBrandHeaderHtml(
  brand: AndesRichTextBrand | null | undefined,
  labels: { viewInBrowser: string },
): string {
  const muted = andesRichTextBrandTokens(brand).muted;
  const logo = brand?.logo?.src
    ? `<figure data-align="center"><img src="${attrValue(brand.logo.src)}" alt="${andesRichTextEscapeHtml(brand.logo.alt ?? brand.name ?? '')}" width="${brand.logo.width ?? 120}"></figure>`
    : brand?.name
      ? `<h2 style="text-align:center">${andesRichTextEscapeHtml(brand.name)}</h2>`
      : '';
  return `<p style="text-align:right"><span style="color:${muted}"><a href="{{ system.viewInBrowserUrl }}">${andesRichTextEscapeHtml(labels.viewInBrowser)}</a></span></p>${logo}`;
}

export function andesRichTextBrandFooterHtml(
  brand: AndesRichTextBrand | null | undefined,
  labels: { unsubscribe: string; preferences: string; sentTo: string },
): string {
  const muted = andesRichTextBrandTokens(brand).muted;
  const line = (html: string) =>
    `<p style="text-align:center"><span style="color:${muted}">${html}</span></p>`;
  const social = brand?.social?.length
    ? `<p data-social style="text-align:center">${brand.social
        .map(
          (item) =>
            `<a href="${attrValue(item.href)}">${andesRichTextEscapeHtml(item.label)}</a>`,
        )
        .join(' · ')}</p>`
    : '';
  return [
    '<hr>',
    social,
    brand?.footer ? line(andesRichTextEscapeHtml(brand.footer)) : '',
    brand?.address ? line(andesRichTextEscapeHtml(brand.address)) : '',
    line(`© {{ system.year }} ${andesRichTextEscapeHtml(brand?.name ?? '')}`),
    line(
      `${andesRichTextEscapeHtml(labels.sentTo)} {{ system.recipientEmail }}.`,
    ),
    `<p style="text-align:center"><a href="{{ system.unsubscribeUrl }}">${andesRichTextEscapeHtml(labels.unsubscribe)}</a> · <a href="{{ system.preferencesUrl }}">${andesRichTextEscapeHtml(labels.preferences)}</a></p>`,
  ].join('');
}

/** How the text writer spells what differs between plain text and a lightweight markup. */
export interface AndesRichTextTextStyle {
  /** A block's runs as text; `strong` asks for the whole line emphasised (a heading). */
  readonly inline: (block: AndesRichTextBlock, strong?: boolean) => string;
  readonly heading: (block: AndesRichTextBlock) => string;
  readonly quote: string;
  readonly bullet: string;
  readonly code: (text: string) => string;
  /** A message keeps one line per block; a text alternative also puts a blank one between. */
  readonly spaced?: boolean | undefined;
  /** How a button reads; without it, in capitals. */
  readonly button?: ((label: string) => string) | undefined;
}

/** A block's runs with `label (address)` for links; `spell` writes each stretch. */
export function andesRichTextLinkedText(
  block: AndesRichTextBlock,
  spell: (runs: readonly AndesRichTextRun[]) => string,
): string {
  let out = '';
  let index = 0;
  while (index < block.runs.length) {
    const link = block.runs[index]?.href;
    let end = index + 1;
    while (end < block.runs.length && block.runs[end]?.href === link) end += 1;
    const label = spell(block.runs.slice(index, end));
    out += !link || label.trim() === link ? label : `${label} (${link})`;
    index = end;
  }
  return out;
}

const PLAIN_STYLE: AndesRichTextTextStyle = {
  inline: (block) =>
    andesRichTextLinkedText(block, (runs) =>
      runs.map((run) => (run.atom ? atomToken(run.atom) : run.text)).join(''),
    ),
  heading: (block) => PLAIN_STYLE.inline(block).toLocaleUpperCase(),
  quote: '> ',
  bullet: '- ',
  code: (text) => text,
  spaced: true,
};

/**
 * The plain-text alternative of an email: headings in capitals, links as `text (address)`,
 * buttons as `LABEL: address`, images as their alternative text, list items with markers, and
 * variables and logic markers as their tokens.
 */
export function andesRichTextToPlainText(
  blocks: readonly AndesRichTextBlock[],
): string {
  return andesRichTextWriteText(blocks, PLAIN_STYLE);
}

/** The text two versions are compared by: everything as it is written, no email capitals. */
export function andesRichTextToCompareText(
  blocks: readonly AndesRichTextBlock[],
): string {
  return andesRichTextWriteText(blocks, {
    ...PLAIN_STYLE,
    heading: PLAIN_STYLE.inline,
    button: (label) => label,
  });
}

/** The one walk of the document that every text output shares. */
export function andesRichTextWriteText(
  blocks: readonly AndesRichTextBlock[],
  style: AndesRichTextTextStyle,
): string {
  const closers = andesTemplateClosers(blocks);
  const lines: string[] = [];
  const counters: number[] = [];
  const text = style.inline;
  const gap = style.spaced ? [''] : [];
  for (let i = 0; i < blocks.length; i++) {
    const block = present(blocks[i]);
    if (block.type !== 'list-item') counters.length = 0;
    switch (block.type) {
      case 'heading':
        lines.push(style.heading(block), ...gap);
        break;
      case 'paragraph':
      case 'quote':
        lines.push(
          block.type === 'quote' ? `${style.quote}${text(block)}` : text(block),
          ...gap,
        );
        break;
      case 'code':
        lines.push(style.code(blockText(block)), ...gap);
        break;
      case 'list-item': {
        const depth = block.depth ?? 0;
        counters.length = depth + 1;
        counters[depth] = (counters[depth] ?? 0) + 1;
        const marker =
          block.list === 'ordered'
            ? `${counters[depth]}.`
            : block.list === 'task'
              ? block.checked
                ? '[x]'
                : '[ ]'
              : style.bullet.trim();
        lines.push(`${'  '.repeat(depth)}${marker} ${text(block)}`);
        if (blocks[i + 1]?.type !== 'list-item') lines.push(...gap);
        break;
      }
      case 'divider':
        lines.push('----------------------------------------', ...gap);
        break;
      case 'image':
        if (block.image?.alt) lines.push(`[${block.image.alt}]`, ...gap);
        break;
      case 'button':
        if (block.button)
          lines.push(
            `${style.button?.(block.button.label) ?? block.button.label.toLocaleUpperCase()}: ${block.button.href}`,
            ...gap,
          );
        break;
      case 'social':
        lines.push(
          (block.social ?? [])
            .map((item) => `${item.label}: ${item.href}`)
            .join('\n'),
          ...gap,
        );
        break;
      case 'template':
        if (block.template)
          lines.push(
            andesTemplateMarkerToken(block.template, closers.get(block.id)),
          );
        break;
      case 'table-cell': {
        let end = i;
        while (
          end + 1 < blocks.length &&
          present(blocks[end + 1]).cell?.table === block.cell?.table
        )
          end += 1;
        const eachRows = new Map<number, string>();
        const rows = tableGrid(blocks.slice(i, end + 1)).map((row, r) =>
          row.map((cell) => {
            if (cell?.cell?.each) eachRows.set(r, cell.cell.each);
            return cell ? text(cell).replace(/\n/g, ' ') : '';
          }),
        );
        rows.forEach((row, r) => {
          const each = eachRows.get(r);
          if (each) lines.push(`{{#each ${each}}}`);
          lines.push(row.join(' | '));
          if (each) lines.push('{{/each}}');
        });
        lines.push(...gap);
        i = end;
        break;
      }
      case 'signature':
        if (block.signature) {
          lines.push(
            '____________________',
            [block.signature.name, block.signature.role, block.signature.date]
              .filter(Boolean)
              .join('\n'),
            ...gap,
          );
        }
        break;
      case 'toc':
        lines.push(
          ...blocks
            .filter((b) => b.type === 'heading')
            .map((b) => `${'  '.repeat((b.level ?? 1) - 1)}${text(b)}`),
          ...gap,
        );
        break;
      case 'spacer':
      case 'page-break':
        break;
    }
  }
  const written = lines.join('\n');
  return (style.spaced ? written.replace(/\n{3,}/g, '\n\n') : written).trim();
}
