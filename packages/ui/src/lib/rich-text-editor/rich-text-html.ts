/**
 * HTML in and out of the document model.
 *
 * Output (`andesRichTextToHtml`) is written from the model, never copied from the DOM, so it can
 * only contain what is listed here:
 *
 * - tags: `p`, `h1`-`h3`, `blockquote`, `ul`, `ol`, `li`, `pre`, `code`, `hr`, `br`, `strong`,
 *   `em`, `u`, `s`, `a`, `span`, `figure`, `img`, `figcaption`, `table`, `colgroup`, `col`,
 *   `thead`, `tbody`, `tr`, `th`, `td`, `div`;
 * - attributes: `href` (only `http`, `https`, `mailto`, `tel`, a root path, `#`, `?` or a
 *   `{{ variable }}`), `rel` and `target="_blank"` on links, `class="language-x"` on a code
 *   block's `code`, `data-task-list` on a task list's `ul` and `data-checked` on its items,
 *   `src` (see `andesRichTextSanitizeImageSrc`), `alt` and `width` on images, `data-align` on
 *   figures, `data-button`, `data-spacer`, `data-page-break`, `data-social`, and a `style`
 *   written by the editor itself: `text-align`, `font-size` (pixels), `color`,
 *   `background-color` (a `#rrggbb` value),
 *   `width` and `height` in pixels or percent.
 *
 * Variables are written as their template tokens (`{{ user.name | upper }}`) in the text, and
 * the logic markers as HTML comments (`<!-- {{#if user.vip}} -->`), which a string template
 * engine renders in place and which survive any HTML parser - even between table rows.
 *
 * Input (`andesRichTextFromHtml`) accepts what pasting brings - web pages, word processors, other
 * editors - and reduces it to the same model: unknown tags are unwrapped (their text is kept),
 * `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, forms and media are dropped with
 * their content, every attribute except the ones above is ignored, event handlers and inline
 * styles never survive (styles are only read to find bold, italic, underline and strike), and
 * links are checked with `andesRichTextSanitizeUrl`. The HTML is parsed with `DOMParser`, which
 * builds an inert document: nothing in it runs or loads.
 */
import {
  AndesRichTextAlign,
  AndesRichTextBlock,
  AndesRichTextCell,
  AndesRichTextHeadingLevel,
  AndesRichTextImageAlign,
  AndesRichTextListKind,
  AndesRichTextMark,
  AndesRichTextRun,
  AndesRichTextRunStyle,
  AndesRichTextSocialLink,
  ANDES_RICH_TEXT_MAX_LIST_DEPTH,
  andesRichTextBlockId,
  atomToken,
  blockText,
  fixListDepths,
  isDocumentEmpty,
  makeAtomRun,
  makeBlock,
  makeRun,
  normalizeRuns,
  normalizeRegions,
  normalizeTables,
  cellSpan,
  clampFontSize,
  tableGrid,
  tableWidths,
  paragraph,
  stripAtomCharacters,
  AndesRichTextBlockExtra,
} from './rich-text-model';
import {
  andesTemplateClosers,
  andesTemplateMarkerToken,
  andesTemplateParseBlock,
  andesTemplateParseVariable,
  andesTemplateTokens,
} from './rich-text-template';
import {
  andesRichTextEscapeHtml,
  andesRichTextSanitizeColor,
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeLink,
} from './rich-text-url';
import { present } from './present';

export interface AndesRichTextHtmlOptions {
  /** Links open in a new tab (`target="_blank" rel="noopener noreferrer"`). Default `true`. */
  readonly newTabLinks?: boolean | undefined;
}

/** Escapes a template token for HTML text, leaving its quotes as they are for the engine. */
export function andesRichTextEscapeToken(token: string): string {
  return token
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** A comment holding a logic token (`--` is never written inside it). */
function markerComment(token: string): string {
  return `<!-- ${token.split('--').join('- -')} -->`;
}

// ---------------------------------------------------------------- output

function styleAttr(
  declarations: readonly (string | false | undefined)[],
): string {
  const list = declarations.filter((d): d is string => !!d);
  return list.length > 0 ? ` style="${list.join(';')}"` : '';
}

function alignStyle(align: AndesRichTextAlign | undefined): string | undefined {
  return align && align !== 'left' ? `text-align:${align}` : undefined;
}

function runToHtml(
  run: AndesRichTextRun,
  options: AndesRichTextHtmlOptions,
): string {
  let html = run.atom
    ? andesRichTextEscapeToken(atomToken(run.atom))
    : andesRichTextEscapeHtml(run.text).replace(/\n/g, '<br>');
  if (run.color || run.highlight || run.fontSize) {
    html = `<span${styleAttr([
      !!run.fontSize && `font-size:${run.fontSize}px`,
      run.color && `color:${run.color}`,
      run.highlight && `background-color:${run.highlight}`,
    ])}>${html}</span>`;
  }
  if (run.marks.includes('code')) {
    html = `<code>${html}</code>`;
  }
  if (run.marks.includes('strike')) {
    html = `<s>${html}</s>`;
  }
  if (run.marks.includes('underline')) {
    html = `<u>${html}</u>`;
  }
  if (run.marks.includes('italic')) {
    html = `<em>${html}</em>`;
  }
  if (run.marks.includes('bold')) {
    html = `<strong>${html}</strong>`;
  }
  if (run.href !== undefined) {
    const safe = andesRichTextSanitizeLink(run.href);
    if (safe !== null) {
      const extra =
        options.newTabLinks === false
          ? ''
          : ' target="_blank" rel="noopener noreferrer"';
      html = `<a href="${andesRichTextEscapeHtml(safe)}"${extra}>${html}</a>`;
    }
  }
  return html;
}

function inlineHtml(
  runs: readonly AndesRichTextRun[],
  options: AndesRichTextHtmlOptions,
): string {
  return runs.map((run) => runToHtml(run, options)).join('');
}

/** Writes the blocks as HTML (see the allowed tags and attributes above). */
export function andesRichTextToHtml(
  blocks: readonly AndesRichTextBlock[],
  options: AndesRichTextHtmlOptions = {},
): string {
  if (isDocumentEmpty(blocks)) {
    return '';
  }
  let html = '';
  const open: { kind: AndesRichTextListKind; depth: number }[] = [];
  const closeList = () => {
    const list = open.pop();
    html += `</li></${list?.kind === 'ordered' ? 'ol' : 'ul'}>`;
  };
  const closeAll = () => {
    while (open.length > 0) {
      closeList();
    }
  };
  const openList = (kind: AndesRichTextListKind) => {
    html +=
      kind === 'ordered'
        ? '<ol>'
        : kind === 'task'
          ? '<ul data-task-list>'
          : '<ul>';
  };

  const closers = andesTemplateClosers(blocks);
  for (let i = 0; i < blocks.length; i++) {
    const block = present(blocks[i]);
    if (block.type !== 'list-item' || block.region) {
      closeAll();
    }
    if (block.region) {
      let end = i;
      while (
        end < blocks.length &&
        present(blocks[end]).region?.id === block.region.id
      ) {
        end += 1;
      }
      html += columnsHtml(blocks.slice(i, end), options);
      i = end - 1;
      continue;
    }
    switch (block.type) {
      case 'paragraph':
        html += `<p${toneAttr(block)}${styleAttr([alignStyle(block.align), ...layoutStyle(block)])}>${inlineHtml(block.runs, options)}</p>`;
        break;
      case 'heading':
        html += `<h${block.level ?? 1}${styleAttr([alignStyle(block.align), ...layoutStyle(block)])}>${inlineHtml(block.runs, options)}</h${block.level ?? 1}>`;
        break;
      case 'signature':
        html += signatureHtml(block);
        break;
      case 'toc':
        html += '<nav data-toc></nav>';
        break;
      case 'image':
        html += imageHtml(block, options);
        break;
      case 'table-cell': {
        const table = block.cell?.table;
        let end = i;
        while (
          end + 1 < blocks.length &&
          present(blocks[end + 1]).type === 'table-cell' &&
          present(blocks[end + 1]).cell?.table === table
        ) {
          end += 1;
        }
        html += tableHtml(blocks.slice(i, end + 1), options);
        i = end;
        break;
      }
      case 'template':
        if (block.template) {
          html += markerComment(
            andesTemplateMarkerToken(block.template, closers.get(block.id)),
          );
        }
        break;
      case 'button':
        html += buttonHtml(block);
        break;
      case 'spacer':
        html += `<div data-spacer style="height:${spacerHeight(block)}px"></div>`;
        break;
      case 'page-break':
        html += '<div data-page-break style="break-after:page"></div>';
        break;
      case 'social':
        html += socialHtml(block, options);
        break;
      case 'quote': {
        const previous = blocks[i - 1];
        const next = blocks[i + 1];
        html += previous?.type === 'quote' ? '' : '<blockquote>';
        html += `<p>${inlineHtml(block.runs, options)}</p>`;
        html += next?.type === 'quote' ? '' : '</blockquote>';
        break;
      }
      case 'code': {
        const lang = block.language
          ? ` class="language-${andesRichTextEscapeHtml(block.language)}"`
          : '';
        html += `<pre><code${lang}>${andesRichTextEscapeHtml(blockText(block))}</code></pre>`;
        break;
      }
      case 'divider':
        html += '<hr>';
        break;
      case 'list-item': {
        const kind = block.list ?? 'bullet';
        const depth = block.depth ?? 0;
        while (open.length > depth + 1) {
          closeList();
        }
        if (open.length === depth + 1 && present(open[depth]).kind !== kind) {
          closeList();
        }
        if (open.length === depth + 1) {
          html += '</li>';
        } else {
          openList(kind);
          open.push({ kind, depth });
        }
        const checked =
          kind === 'task'
            ? ` data-checked="${block.checked ? 'true' : 'false'}"`
            : '';
        html += `<li${checked}>${inlineHtml(block.runs, options)}`;
        break;
      }
    }
  }
  closeAll();
  return html;
}

function toneAttr(block: AndesRichTextBlock): string {
  return block.tone ? ` data-tone="${block.tone}"` : '';
}

/** Indentation, spacing and page-break styles written by the editor (and read back). */
function layoutStyle(block: AndesRichTextBlock): (string | undefined)[] {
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
    block.keepNext ? 'break-after:avoid' : undefined,
    block.breakBefore ? 'break-before:page' : undefined,
  ];
}

function withoutRegion(block: AndesRichTextBlock): AndesRichTextBlock {
  const copy = { ...block };
  delete (copy as { region?: unknown | undefined }).region;
  return copy;
}

/** A columns row: a flex row of column elements, each holding its own blocks. */
function columnsHtml(
  group: readonly AndesRichTextBlock[],
  options: AndesRichTextHtmlOptions,
): string {
  const region = present(group[0]).region;
  if (!region) return '';
  const widths =
    region.widths ?? new Array(region.cols).fill(100 / region.cols);
  const attrs = [
    ` data-columns="${region.cols}"`,
    region.widths ? ` data-widths="${region.widths.join(',')}"` : '',
    region.gap !== undefined ? ` data-gap="${region.gap}"` : '',
    region.valign ? ` data-valign="${region.valign}"` : '',
    region.border ? ' data-border' : '',
  ].join('');
  const columns = Array.from({ length: region.cols }, (_, c) => {
    const inner = andesRichTextToHtml(
      group.filter((b) => b.region?.col === c).map(withoutRegion),
      options,
    );
    return `<div data-column style="flex:${Math.round(widths[c] * 10) / 10} 1 0">${inner}</div>`;
  });
  return `<div${attrs} style="display:flex;gap:${region.gap ?? 24}px">${columns.join('')}</div>`;
}

function signatureHtml(block: AndesRichTextBlock): string {
  const sig = block.signature;
  if (!sig) return '';
  const attr = (name: string, value: string | undefined) =>
    value
      ? ` data-${name}="${andesRichTextEscapeToken(value).replace(/"/g, '&quot;')}"`
      : '';
  const src = sig.image ? andesRichTextSanitizeImageSrc(sig.image) : null;
  const lines = [
    sig.name ? `<strong>${andesRichTextEscapeToken(sig.name)}</strong>` : '',
    sig.role,
    sig.date,
  ]
    .filter(Boolean)
    .map((line) =>
      line?.startsWith('<strong>')
        ? line
        : andesRichTextEscapeToken(line ?? ''),
    );
  return `<div data-signature${attr('name', sig.name)}${attr('role', sig.role)}${attr('date', sig.date)}${src ? attr('image', src) : ''}${attr('line', sig.line)}${attr('align', sig.align)}><p>${lines.join('<br>')}</p></div>`;
}

export function spacerHeight(block: AndesRichTextBlock): number {
  return Math.max(4, Math.min(Math.round(block.height ?? 24), 400));
}

function linkAttrs(href: string, options: AndesRichTextHtmlOptions): string {
  const extra =
    options.newTabLinks === false
      ? ''
      : ' target="_blank" rel="noopener noreferrer"';
  return ` href="${andesRichTextEscapeToken(href).replace(/"/g, '&quot;')}"${extra}`;
}

function imageHtml(
  block: AndesRichTextBlock,
  options: AndesRichTextHtmlOptions,
): string {
  const image = block.image;
  const src = andesRichTextSanitizeImageSrc(image?.src);
  if (!image || src === null) {
    return '';
  }
  const align = image.align ?? 'center';
  const width = image.width ? Math.round(image.width) : undefined;
  let img = `<img src="${andesRichTextEscapeToken(src).replace(/"/g, '&quot;')}" alt="${andesRichTextEscapeHtml(image.alt)}"${width ? ` width="${width}"` : ''}>`;
  const href = image.href ? andesRichTextSanitizeLink(image.href) : null;
  if (href) {
    img = `<a${linkAttrs(href, options)}>${img}</a>`;
  }
  const caption = image.caption
    ? `<figcaption>${andesRichTextEscapeHtml(image.caption)}</figcaption>`
    : '';
  return `<figure data-align="${align}"${styleAttr([figureStyle(align)])}>${img}${caption}</figure>`;
}

function figureStyle(align: AndesRichTextImageAlign): string {
  switch (align) {
    case 'left':
      return 'text-align:left';
    case 'right':
      return 'text-align:right';
    case 'float-left':
      return 'float:left;margin:0 1em 0.5em 0';
    case 'float-right':
      return 'float:right;margin:0 0 0.5em 1em';
    default:
      return 'text-align:center';
  }
}

function tableHtml(
  cells: readonly AndesRichTextBlock[],
  options: AndesRichTextHtmlOptions,
): string {
  const rows = tableGrid(cells).map((row) =>
    row.filter((cell): cell is AndesRichTextBlock => !!cell),
  );
  const first = rows[0] ?? [];
  const widths = tableWidths(cells);
  const colgroup = widths.some((w) => w)
    ? `<colgroup>${widths.map((w) => (w ? `<col style="width:${Math.round(w)}%">` : '<col>')).join('')}</colgroup>`
    : '';
  const headerRow =
    first.length > 0 && first.every((cell) => cell.cell?.header);
  // A header cell cannot reach out of `thead`, so the rows it covers belong to it.
  const headRows = headerRow
    ? Math.max(...first.map((cell) => cell.cell?.rowspan ?? 1))
    : 0;
  const rowHtml = (row: readonly AndesRichTextBlock[]) =>
    `<tr>${row
      .map((cell) => {
        const tag = cell.cell?.header ? 'th' : 'td';
        const { colspan, rowspan } = cell.cell ?? {};
        const spans = `${colspan ? ` colspan="${cellSpan(colspan) ?? 1}"` : ''}${rowspan ? ` rowspan="${cellSpan(rowspan) ?? 1}"` : ''}`;
        return `<${tag}${spans}${styleAttr([alignStyle(cell.align)])}>${inlineHtml(cell.runs, options)}</${tag}>`;
      })
      .join('')}</tr>`;
  const eachRowHtml = (row: readonly AndesRichTextBlock[]) => {
    const each = row[0]?.cell?.each;
    return each
      ? `${markerComment(`{{#each ${each}}}`)}${rowHtml(row)}${markerComment('{{/each}}')}`
      : rowHtml(row);
  };
  const head = headerRow
    ? `<thead>${rows.slice(0, headRows).map(rowHtml).join('')}</thead>`
    : '';
  const body = rows.slice(headRows).map(eachRowHtml).join('');
  return `<table>${colgroup}${head}<tbody>${body}</tbody></table>`;
}

function buttonHtml(block: AndesRichTextBlock): string {
  const button = block.button;
  if (!button) {
    return '';
  }
  const href = andesRichTextSanitizeLink(button.href) ?? '#';
  const style = styleAttr([
    button.color && `background-color:${button.color}`,
    button.textColor && `color:${button.textColor}`,
  ]);
  return `<p data-button${styleAttr([`text-align:${button.align ?? 'center'}`])}><a data-button href="${andesRichTextEscapeToken(href).replace(/"/g, '&quot;')}"${style}>${andesRichTextEscapeToken(button.label)}</a></p>`;
}

function socialHtml(
  block: AndesRichTextBlock,
  options: AndesRichTextHtmlOptions,
): string {
  const links = (block.social ?? [])
    .map((item) => {
      const href = andesRichTextSanitizeLink(item.href);
      return href
        ? `<a${linkAttrs(href, options)}>${andesRichTextEscapeHtml(item.label)}</a>`
        : '';
    })
    .filter((html) => html !== '');
  return `<p data-social${styleAttr([`text-align:${block.align ?? 'center'}`])}>${links.join(' · ')}</p>`;
}

// ---------------------------------------------------------------- input

const DROPPED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'svg',
  'math',
  'template',
  'noscript',
  'head',
  'title',
  'meta',
  'link',
  'base',
  'form',
  'button',
  'select',
  'option',
  'textarea',
  'canvas',
  'audio',
  'video',
  'source',
  'track',
  'picture',
  'map',
  'area',
  'dialog',
  'slot',
]);

const BLOCK_CONTAINERS = new Set([
  'p',
  'div',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'aside',
  'nav',
  'figure',
  'figcaption',
  'address',
  'details',
  'summary',
  'dl',
  'dt',
  'dd',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'td',
  'th',
  'caption',
  'body',
  'html',
]);

const MAX_DEPTH = 64;

interface Format {
  readonly marks: readonly AndesRichTextMark[];
  readonly href?: string | undefined;
  readonly color?: string | undefined;
  readonly highlight?: string | undefined;
  readonly fontSize?: number | undefined;
}

function styleOf(format: Format): AndesRichTextRunStyle {
  return {
    color: format.color,
    highlight: format.highlight,
    fontSize: format.fontSize,
  };
}

/** A `font-size` written in pixels or points, as pixels within the range. */
function readFontSize(value: string): number | undefined {
  const text = value.trim().toLowerCase();
  const unit = text.slice(-2);
  const digits = text.slice(0, -2);
  if ((unit !== 'px' && unit !== 'pt') || !/^[0-9.]{1,8}$/.test(digits)) {
    return undefined;
  }
  const number = Number(digits);
  return clampFontSize(unit === 'pt' ? (number * 4) / 3 : number);
}

/** Text colour, highlight and size from an inline `style`, when they are plain values. */
function styleColors(style: string | null, format: Format): Format {
  if (!style) {
    return format;
  }
  let next = format;
  for (const declaration of style.split(';')) {
    const colon = declaration.indexOf(':');
    if (colon === -1) continue;
    const property = declaration.slice(0, colon).trim().toLowerCase();
    if (property === 'font-size') {
      const fontSize = readFontSize(declaration.slice(colon + 1));
      if (fontSize) next = { ...next, fontSize };
      continue;
    }
    const value = andesRichTextSanitizeColor(declaration.slice(colon + 1));
    if (!value) continue;
    if (property === 'color') {
      next = { ...next, color: value };
    } else if (property === 'background-color' || property === 'background') {
      next = { ...next, highlight: value };
    }
  }
  return next;
}

const TONES: readonly string[] = [
  'neutral',
  'info',
  'success',
  'warning',
  'danger',
];

/** The paragraph attributes the editor writes as styles (and `data-tone`). */
function readLayout(element: Element): AndesRichTextBlockExtra {
  const out: Record<string, unknown> = {};
  const em = (value: string) =>
    value.trim().endsWith('em') ? parseFloat(value) : NaN;
  const px = (value: string) =>
    value.trim().endsWith('px') ? parseFloat(value) : NaN;
  let marginLeft = NaN;
  let paddingLeft = NaN;
  let textIndent = NaN;
  for (const declaration of (element.getAttribute('style') ?? '').split(';')) {
    const colon = declaration.indexOf(':');
    if (colon === -1) continue;
    const property = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration
      .slice(colon + 1)
      .trim()
      .toLowerCase();
    if (property === 'margin-left') marginLeft = em(value);
    else if (property === 'padding-left') paddingLeft = em(value);
    else if (property === 'text-indent') textIndent = em(value);
    else if (property === 'margin-top' && Number.isFinite(px(value)))
      out['spaceBefore'] = Math.max(0, Math.min(px(value), 200));
    else if (property === 'margin-bottom' && Number.isFinite(px(value)))
      out['spaceAfter'] = Math.max(0, Math.min(px(value), 200));
    else if (
      (property === 'break-after' || property === 'page-break-after') &&
      value === 'avoid'
    )
      out['keepNext'] = true;
    else if (
      (property === 'break-before' && value === 'page') ||
      (property === 'page-break-before' && value === 'always')
    )
      out['breakBefore'] = true;
  }
  if (
    Number.isFinite(textIndent) &&
    textIndent < 0 &&
    Number.isFinite(paddingLeft)
  ) {
    out['hanging'] = true;
    out['indent'] = Math.round(Math.max(0, paddingLeft - 2) / 2);
  } else if (Number.isFinite(marginLeft) && marginLeft > 0) {
    out['indent'] = Math.round(marginLeft / 2);
  }
  const tone = element.getAttribute('data-tone') ?? '';
  if (TONES.includes(tone)) out['tone'] = tone;
  return out as AndesRichTextBlockExtra;
}

function readAlign(element: Element): AndesRichTextAlign | undefined {
  const attr = (element.getAttribute('align') ?? '').toLowerCase();
  let value = attr;
  for (const declaration of (element.getAttribute('style') ?? '').split(';')) {
    const colon = declaration.indexOf(':');
    if (
      colon !== -1 &&
      declaration.slice(0, colon).trim().toLowerCase() === 'text-align'
    ) {
      value = declaration
        .slice(colon + 1)
        .trim()
        .toLowerCase();
    }
  }
  return value === 'center' || value === 'right' || value === 'justify'
    ? value
    : undefined;
}

function styleNumber(element: Element, property: string): number | undefined {
  for (const declaration of (element.getAttribute('style') ?? '').split(';')) {
    const colon = declaration.indexOf(':');
    if (
      colon !== -1 &&
      declaration.slice(0, colon).trim().toLowerCase() === property
    ) {
      const number = parseFloat(declaration.slice(colon + 1));
      return Number.isFinite(number) ? number : undefined;
    }
  }
  return undefined;
}

function cleanText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const control =
      (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) ||
      code === 0x7f ||
      (code >= 0x202a && code <= 0x202e);
    if (!control) {
      out += text[i];
    }
  }
  return out;
}

function withMark(
  marks: readonly AndesRichTextMark[],
  mark: AndesRichTextMark,
  on: boolean,
): readonly AndesRichTextMark[] {
  const rest = marks.filter((m) => m !== mark);
  return on ? [...rest, mark] : rest;
}

function styleMarks(
  style: string | null,
  marks: readonly AndesRichTextMark[],
): readonly AndesRichTextMark[] {
  if (!style) {
    return marks;
  }
  let next = marks;
  for (const declaration of style.split(';')) {
    const colon = declaration.indexOf(':');
    if (colon === -1) {
      continue;
    }
    const property = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration
      .slice(colon + 1)
      .trim()
      .toLowerCase();
    if (property === 'font-weight') {
      const weight = Number(value);
      next = withMark(
        next,
        'bold',
        value === 'bold' ||
          value === 'bolder' ||
          (weight >= 600 && weight <= 1000),
      );
    } else if (property === 'font-style') {
      next = withMark(
        next,
        'italic',
        value === 'italic' || value === 'oblique',
      );
    } else if (
      property === 'text-decoration' ||
      property === 'text-decoration-line'
    ) {
      if (value.includes('underline')) {
        next = withMark(next, 'underline', true);
      }
      if (value.includes('line-through')) {
        next = withMark(next, 'strike', true);
      }
    }
  }
  return next;
}

function isCheckbox(element: Element): boolean {
  return (
    element.tagName.toLowerCase() === 'input' &&
    (element.getAttribute('type') ?? '').toLowerCase() === 'checkbox'
  );
}

/** A task item's checkbox: a direct child, or one inside its first paragraph or label. */
function findCheckbox(item: Element): Element | null {
  for (const child of Array.from(item.children)) {
    if (isCheckbox(child)) {
      return child;
    }
    const tag = child.tagName.toLowerCase();
    if (tag === 'p' || tag === 'label') {
      const inner = Array.from(child.children).find(isCheckbox);
      if (inner) {
        return inner;
      }
    }
  }
  return null;
}

class Collector {
  readonly blocks: AndesRichTextBlock[] = [];
  private runs: AndesRichTextRun[] = [];
  private lastSpace = true;

  text(raw: string, format: Format, preserve = false): void {
    let text = cleanText(raw);
    if (!preserve) {
      text = text.replace(/[ \t\r\n\f\xa0]+/g, ' ');
      if (this.lastSpace && text.startsWith(' ')) {
        text = text.slice(1);
      }
    } else {
      text = text.replace(/\r\n?/g, '\n');
    }
    if (text === '') {
      return;
    }
    this.lastSpace = text.endsWith(' ') || text.endsWith('\n');
    this.runs.push(...textToRuns(text, format));
  }

  lineBreak(format: Format): void {
    const last = this.runs[this.runs.length - 1];
    if (last && last.text.endsWith(' ')) {
      this.runs[this.runs.length - 1] = {
        ...last,
        text: last.text.slice(0, -1),
      };
    }
    this.runs.push(makeRun('\n', format.marks, format.href, styleOf(format)));
    this.lastSpace = true;
  }

  lineBreakIfContent(format: Format): void {
    if (this.hasContent()) {
      this.lineBreak(format);
    }
  }

  hasContent(): boolean {
    return this.runs.some((run) => run.text.trim() !== '');
  }

  /** Writes the text collected so far as one block, trimmed, then starts a fresh one. */
  flush(
    make: (runs: AndesRichTextRun[]) => AndesRichTextBlock,
    keepEmpty = false,
  ): void {
    const runs = trimRuns(this.runs);
    this.runs = [];
    this.lastSpace = true;
    if (runs.length === 0 && !keepEmpty) {
      return;
    }
    // A paragraph holding nothing but a logic token is that marker.
    if (runs.length === 1 && !present(runs[0]).atom) {
      const text = present(runs[0]).text.trim();
      const tokens = andesTemplateTokens(text);
      if (
        tokens.length === 1 &&
        present(tokens[0]).start === 0 &&
        present(tokens[0]).end === text.length
      ) {
        const marker = andesTemplateParseBlock(present(tokens[0]).inner);
        if (marker) {
          this.blocks.push(makeBlock('template', [], { template: marker }));
          return;
        }
      }
    }
    this.blocks.push(make(runs));
  }

  takeRuns(): AndesRichTextRun[] {
    const runs = trimRuns(this.runs);
    this.runs = [];
    this.lastSpace = true;
    return runs;
  }

  push(block: AndesRichTextBlock): void {
    this.blocks.push(block);
  }
}

/** Text with its `{{ variable }}` tokens as variable runs (other tokens stay text). */
export function textToRuns(text: string, format: Format): AndesRichTextRun[] {
  const clean = stripAtomCharacters(text);
  const style = styleOf(format);
  const out: AndesRichTextRun[] = [];
  let from = 0;
  for (const token of andesTemplateTokens(clean)) {
    const variable = andesTemplateParseVariable(token.inner);
    if (!variable) {
      continue;
    }
    if (token.start > from) {
      out.push(
        makeRun(
          clean.slice(from, token.start),
          format.marks,
          format.href,
          style,
        ),
      );
    }
    out.push(makeAtomRun(variable, format.marks, format.href, style));
    from = token.end;
  }
  if (from < clean.length) {
    out.push(makeRun(clean.slice(from), format.marks, format.href, style));
  }
  return out;
}

function trimRuns(runs: readonly AndesRichTextRun[]): AndesRichTextRun[] {
  const out = normalizeRuns(runs);
  while (out.length > 0) {
    const last = present(out[out.length - 1]);
    if (last.atom) break;
    const trimmed = last.text.replace(/[ \n]+$/, '');
    if (trimmed === '') {
      out.pop();
    } else {
      out[out.length - 1] = { ...last, text: trimmed };
      break;
    }
  }
  while (out.length > 0) {
    const first = present(out[0]);
    if (first.atom) break;
    const trimmed = first.text.replace(/^[ \n]+/, '');
    if (trimmed === '') {
      out.shift();
    } else {
      out[0] = { ...first, text: trimmed };
      break;
    }
  }
  return out;
}

interface Context {
  readonly format: Format;
  readonly quote: boolean;
  readonly depth: number;
  readonly align?: AndesRichTextAlign | undefined;
  readonly layout?: AndesRichTextBlockExtra | undefined;
}

/** A logic marker written as a comment (`<!-- {{#if x}} -->`), or `null`. */
function commentMarker(text: string) {
  const tokens = andesTemplateTokens(text.trim());
  return tokens.length === 1
    ? andesTemplateParseBlock(present(tokens[0]).inner)
    : null;
}

class HtmlReader {
  readonly out = new Collector();

  walkChildren(node: Node, ctx: Context): void {
    if (ctx.depth > MAX_DEPTH) {
      return;
    }
    for (const child of Array.from(node.childNodes)) {
      this.walk(child, ctx);
    }
  }

  private block(element: Element, ctx: Context, keepEmpty = false): void {
    this.flushPlain(ctx);
    const align = readAlign(element);
    const inner: Context = {
      ...ctx,
      depth: ctx.depth + 1,
      align: align ?? ctx.align,
      layout:
        element.tagName.toLowerCase() === 'p'
          ? readLayout(element)
          : ctx.layout,
      format: styleColors(element.getAttribute('style'), {
        ...ctx.format,
        marks: styleMarks(element.getAttribute('style'), ctx.format.marks),
      }),
    };
    this.walkChildren(element, inner);
    this.flushPlain(inner, keepEmpty);
  }

  private flushPlain(ctx: Context, keepEmpty = false): void {
    this.out.flush(
      (runs) =>
        makeBlock(ctx.quote ? 'quote' : 'paragraph', runs, {
          ...(ctx.quote ? {} : (ctx.layout ?? {})),
          align: ctx.quote ? undefined : ctx.align,
        }),
      keepEmpty,
    );
  }

  walk(node: Node, ctx: Context): void {
    if (node.nodeType === 3) {
      this.out.text(node.nodeValue ?? '', ctx.format);
      return;
    }
    if (node.nodeType === 8) {
      const marker = commentMarker(node.nodeValue ?? '');
      if (marker) {
        this.flushPlain(ctx);
        this.out.push(makeBlock('template', [], { template: marker }));
      }
      return;
    }
    if (node.nodeType !== 1) {
      return;
    }
    const element = node as Element;
    const tag = element.tagName.toLowerCase();
    if (DROPPED_TAGS.has(tag)) {
      return;
    }
    const next = { ...ctx, depth: ctx.depth + 1 };
    if (element.hasAttribute('data-columns')) {
      this.flushPlain(ctx);
      this.readColumns(element, next);
      return;
    }
    if (element.hasAttribute('data-signature')) {
      this.flushPlain(ctx);
      const attr = (name: string) =>
        cleanText(element.getAttribute(`data-${name}`) ?? '').trim();
      const line = attr('line');
      const align = attr('align');
      const image = andesRichTextSanitizeImageSrc(attr('image'));
      this.out.push(
        makeBlock('signature', [], {
          signature: {
            name: attr('name'),
            ...(attr('role') ? { role: attr('role') } : {}),
            ...(attr('date') ? { date: attr('date') } : {}),
            ...(image ? { image } : {}),
            ...(line === 'dashed' || line === 'none' ? { line } : {}),
            ...(align === 'center' || align === 'right' ? { align } : {}),
          },
        }),
      );
      return;
    }
    if (element.hasAttribute('data-toc')) {
      this.flushPlain(ctx);
      this.out.push(makeBlock('toc'));
      return;
    }
    if (element.hasAttribute('data-spacer')) {
      this.flushPlain(ctx);
      this.out.push(
        makeBlock('spacer', [], {
          height: styleNumber(element, 'height') ?? 24,
        }),
      );
      return;
    }
    if (
      element.hasAttribute('data-page-break') ||
      (element.getAttribute('style') ?? '')
        .toLowerCase()
        .includes('page-break-after')
    ) {
      this.flushPlain(ctx);
      this.out.push(makeBlock('page-break'));
      return;
    }
    if (element.hasAttribute('data-social')) {
      this.flushPlain(ctx);
      const social: AndesRichTextSocialLink[] = [];
      for (const anchor of Array.from(element.querySelectorAll('a'))) {
        const href = andesRichTextSanitizeLink(anchor.getAttribute('href'));
        const label = (anchor.textContent ?? '').trim();
        if (href && label) social.push({ label, href });
      }
      this.out.push(
        makeBlock('social', [], {
          social,
          align: readAlign(element) ?? 'center',
        }),
      );
      return;
    }
    if (element.hasAttribute('data-button') && tag !== 'a') {
      const anchor = element.querySelector('a');
      if (anchor) {
        this.flushPlain(ctx);
        this.readButton(anchor, readAlign(element));
        return;
      }
    }
    switch (tag) {
      case 'br':
        this.out.lineBreak(ctx.format);
        return;
      case 'img':
        this.flushPlain(ctx);
        this.readImage(element, null, undefined);
        return;
      case 'figure': {
        const img = element.querySelector('img');
        if (img) {
          this.flushPlain(ctx);
          const caption = element.querySelector('figcaption');
          this.readImage(img, caption, element);
          return;
        }
        break;
      }
      case 'table':
        this.flushPlain(ctx);
        this.readTable(element, next);
        return;
      case 'hr':
        this.flushPlain(ctx);
        this.out.push(makeBlock('divider'));
        return;
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        this.flushPlain(ctx);
        this.walkChildren(element, {
          ...next,
          format: styleColors(element.getAttribute('style'), ctx.format),
        });
        const level = Math.min(Number(tag[1]), 3) as AndesRichTextHeadingLevel;
        const align = readAlign(element);
        this.out.flush((runs) =>
          ctx.quote
            ? makeBlock('quote', runs)
            : makeBlock('heading', runs, {
                ...readLayout(element),
                level,
                align,
              }),
        );
        return;
      }
      case 'blockquote':
        this.flushPlain(ctx);
        this.walkChildren(element, { ...next, quote: true });
        this.out.flush((runs) => makeBlock('quote', runs));
        return;
      case 'pre':
        this.flushPlain(ctx);
        this.readCode(element);
        return;
      case 'ul':
      case 'ol':
        this.flushPlain(ctx);
        this.readList(element, 0, next);
        return;
      case 'li':
        this.block(element, ctx);
        return;
      case 'input':
        return;
      case 'a': {
        if (element.hasAttribute('data-button')) {
          this.flushPlain(ctx);
          this.readButton(element, undefined);
          return;
        }
        const href = andesRichTextSanitizeLink(element.getAttribute('href'));
        this.walkChildren(element, {
          ...next,
          format: styleColors(element.getAttribute('style'), {
            ...ctx.format,
            marks: styleMarks(element.getAttribute('style'), ctx.format.marks),
            href: href ?? ctx.format.href,
          }),
        });
        return;
      }
    }
    if (BLOCK_CONTAINERS.has(tag)) {
      this.block(element, ctx, tag === 'p');
      return;
    }
    // Inline or unknown: keep the text, take the formatting from the tag and its style.
    let marks = ctx.format.marks;
    switch (tag) {
      case 'strong':
      case 'b':
        marks = withMark(marks, 'bold', true);
        break;
      case 'em':
      case 'i':
      case 'cite':
      case 'dfn':
      case 'var':
        marks = withMark(marks, 'italic', true);
        break;
      case 'u':
      case 'ins':
        marks = withMark(marks, 'underline', true);
        break;
      case 's':
      case 'strike':
      case 'del':
        marks = withMark(marks, 'strike', true);
        break;
      case 'code':
      case 'kbd':
      case 'samp':
      case 'tt':
        marks = withMark(marks, 'code', true);
        break;
    }
    marks = styleMarks(element.getAttribute('style'), marks);
    this.walkChildren(element, {
      ...next,
      format: styleColors(element.getAttribute('style'), {
        ...ctx.format,
        marks,
      }),
    });
  }

  private readColumns(element: Element, ctx: Context): void {
    const columns = Array.from(element.children).filter((child) =>
      child.hasAttribute('data-column'),
    );
    if (columns.length < 1) {
      this.walkChildren(element, ctx);
      return;
    }
    const cols = Math.min(columns.length, 4);
    const widths = (element.getAttribute('data-widths') ?? '')
      .split(',')
      .map((w) => parseFloat(w))
      .filter((w) => Number.isFinite(w) && w > 0);
    const gap = parseFloat(element.getAttribute('data-gap') ?? '');
    const valign = element.getAttribute('data-valign');
    const id = andesRichTextBlockId();
    columns.slice(0, cols).forEach((column, col) => {
      const start = this.out.blocks.length;
      this.walkChildren(column, {
        ...ctx,
        quote: false,
        align: undefined,
        layout: undefined,
      });
      this.flushPlain({
        ...ctx,
        quote: false,
        align: undefined,
        layout: undefined,
      });
      if (this.out.blocks.length === start) {
        this.out.push(paragraph());
      }
      for (let i = start; i < this.out.blocks.length; i++) {
        this.out.blocks[i] = {
          ...present(this.out.blocks[i]),
          region: {
            id,
            col,
            cols,
            ...(widths.length === cols ? { widths } : {}),
            ...(Number.isFinite(gap) ? { gap } : {}),
            ...(valign === 'middle' || valign === 'bottom' ? { valign } : {}),
            ...(element.hasAttribute('data-border') ? { border: true } : {}),
          },
        };
      }
    });
  }

  private readImage(
    img: Element,
    caption: Element | null,
    figure: Element | undefined,
  ): void {
    const src = andesRichTextSanitizeImageSrc(img.getAttribute('src'));
    if (src === null) {
      return;
    }
    const widthAttr = Number(img.getAttribute('width'));
    const width =
      Number.isFinite(widthAttr) && widthAttr > 0
        ? widthAttr
        : styleNumber(img, 'width');
    const dataAlign = figure?.getAttribute('data-align') ?? '';
    const known: AndesRichTextImageAlign[] = [
      'left',
      'center',
      'right',
      'full',
      'float-left',
      'float-right',
    ];
    const align = known.includes(dataAlign as AndesRichTextImageAlign)
      ? (dataAlign as AndesRichTextImageAlign)
      : figure
        ? (readAlign(figure) as AndesRichTextImageAlign | undefined)
        : undefined;
    const link = img.parentElement?.closest('a');
    const href = link
      ? andesRichTextSanitizeLink(link.getAttribute('href'))
      : null;
    const captionText = cleanText(caption?.textContent ?? '').trim();
    this.out.push(
      makeBlock('image', [], {
        image: {
          src,
          alt: cleanText(img.getAttribute('alt') ?? '').trim(),
          ...(width && width > 0
            ? { width: Math.min(Math.round(width), 4000) }
            : {}),
          ...(align ? { align } : {}),
          ...(captionText ? { caption: captionText } : {}),
          ...(href ? { href } : {}),
        },
      }),
    );
  }

  private readButton(
    anchor: Element,
    align: AndesRichTextAlign | undefined,
  ): void {
    const href = andesRichTextSanitizeLink(anchor.getAttribute('href')) ?? '';
    const format = styleColors(anchor.getAttribute('style'), { marks: [] });
    this.out.push(
      makeBlock('button', [], {
        button: {
          label: cleanText(anchor.textContent ?? '').trim(),
          href,
          align: align === 'left' || align === 'right' ? align : 'center',
          ...(format.highlight ? { color: format.highlight } : {}),
          ...(format.color ? { textColor: format.color } : {}),
        },
      }),
    );
  }

  private readTable(table: Element, ctx: Context): void {
    const id = andesRichTextBlockId();
    const rows: { element: Element; each?: string | undefined }[] = [];
    let each: string | undefined;
    const visit = (parent: Element) => {
      for (const child of Array.from(parent.childNodes)) {
        if (child.nodeType === 8) {
          const marker = commentMarker(child.nodeValue ?? '');
          if (marker?.kind === 'each') each = marker.expr;
          if (marker?.kind === 'end') each = undefined;
          continue;
        }
        if (child.nodeType !== 1) continue;
        const tag = (child as Element).tagName.toLowerCase();
        if (tag === 'thead' || tag === 'tbody' || tag === 'tfoot') {
          visit(child as Element);
        } else if (tag === 'tr') {
          rows.push({
            element: child as Element,
            each: (child as Element).getAttribute('data-each') ?? each,
          });
        }
      }
    };
    visit(table);
    const widths: (number | undefined)[] = [];
    Array.from(table.querySelectorAll('col')).forEach((col, i) => {
      const width = styleNumber(col, 'width');
      widths[i] = width && width > 0 && width <= 100 ? width : undefined;
    });
    const cells: AndesRichTextBlock[] = [];
    rows.forEach((row, r) => {
      let c = 0;
      let column = 0;
      for (const element of Array.from(row.element.children)) {
        const tag = element.tagName.toLowerCase();
        if (tag !== 'td' && tag !== 'th') continue;
        const inner: Context = {
          ...ctx,
          quote: false,
          depth: ctx.depth + 1,
          align: undefined,
        };
        this.out.takeRuns();
        for (const child of Array.from(element.childNodes)) {
          const childTag =
            child.nodeType === 1
              ? (child as Element).tagName.toLowerCase()
              : '';
          if (childTag !== '' && this.isBlockTag(childTag)) {
            this.out.lineBreakIfContent(inner.format);
            this.walkChildren(child, inner);
          } else {
            this.walk(child, inner);
          }
        }
        const runs = this.out.takeRuns();
        const colspan = readSpan(element, 'colspan');
        const rowspan = cellSpan(
          Math.min(readSpan(element, 'rowspan') ?? 1, rows.length - r),
        );
        const covered = widths.slice(column, column + (colspan ?? 1));
        const cell: AndesRichTextCell = {
          table: id,
          row: r,
          col: c,
          ...(tag === 'th' ? { header: true } : {}),
          ...(row.each ? { each: row.each } : {}),
          ...(r === 0 && !colspan && covered[0] ? { width: covered[0] } : {}),
          ...(colspan ? { colspan } : {}),
          ...(rowspan ? { rowspan } : {}),
          ...(r === 0 && colspan && covered.some((w) => w)
            ? { widths: Array.from(covered, (w) => w ?? 0) }
            : {}),
        };
        column += colspan ?? 1;
        cells.push(
          makeBlock('table-cell', runs, { cell, align: readAlign(element) }),
        );
        c += 1;
      }
    });
    if (cells.length > 0) {
      for (const cell of normalizeTables(cells)) {
        this.out.push(cell);
      }
    }
  }

  isBlockTag(tag: string): boolean {
    return (
      BLOCK_CONTAINERS.has(tag) ||
      tag === 'ul' ||
      tag === 'ol' ||
      tag === 'pre' ||
      tag === 'blockquote' ||
      tag === 'hr' ||
      (tag.length === 2 &&
        tag[0] === 'h' &&
        (tag[1] ?? '') >= '1' &&
        (tag[1] ?? '') <= '6')
    );
  }

  private readCode(element: Element): void {
    const code = element.querySelector('code');
    const holder = code ?? element;
    let language: string | undefined;
    for (const name of (code?.getAttribute('class') ?? '').split(/\s+/)) {
      if (name.startsWith('language-') && name.length > 9) {
        language = name.slice(9);
      }
    }
    language ??= element.getAttribute('data-language') ?? undefined;
    if (language && !/^[A-Za-z0-9+#._-]{1,32}$/.test(language)) {
      language = undefined;
    }
    let text = cleanText(holder.textContent ?? '').replace(/\r\n?/g, '\n');
    if (text.endsWith('\n')) {
      text = text.slice(0, -1);
    }
    this.out.push(
      makeBlock('code', text === '' ? [] : [makeRun(text)], { language }),
    );
  }

  private listKind(list: Element): AndesRichTextListKind {
    if (list.tagName.toLowerCase() === 'ol') {
      return 'ordered';
    }
    return 'bullet';
  }

  private readList(list: Element, depth: number, ctx: Context): void {
    const taskList =
      list.hasAttribute('data-task-list') ||
      (list.getAttribute('data-type') ?? '').toLowerCase() === 'tasklist' ||
      (list.getAttribute('class') ?? '').includes('contains-task-list');
    for (const child of Array.from(list.children)) {
      if (child.tagName.toLowerCase() !== 'li') {
        continue;
      }
      this.readItem(child, list, depth, taskList, ctx);
    }
  }

  private readItem(
    item: Element,
    list: Element,
    depth: number,
    taskList: boolean,
    ctx: Context,
  ): void {
    let kind = this.listKind(list);
    let checked = false;
    const checkbox = findCheckbox(item);
    if (item.hasAttribute('data-checked')) {
      kind = 'task';
      checked = item.getAttribute('data-checked')?.toLowerCase() === 'true';
    } else if (checkbox) {
      kind = 'task';
      checked = checkbox.hasAttribute('checked');
    } else if (
      taskList &&
      (item.getAttribute('class') ?? '').includes('task-list-item')
    ) {
      kind = 'task';
    }
    const level = Math.min(depth, ANDES_RICH_TEXT_MAX_LIST_DEPTH - 1);
    const make = (runs: AndesRichTextRun[]) =>
      makeBlock('list-item', runs, { list: kind, depth: level, checked });
    const inner: Context = { ...ctx, quote: false, depth: ctx.depth + 1 };
    this.out.flush((runs) => makeBlock('paragraph', runs));
    let started = false;
    for (const child of Array.from(item.childNodes)) {
      const tag =
        child.nodeType === 1 ? (child as Element).tagName.toLowerCase() : '';
      if (tag === 'ul' || tag === 'ol') {
        this.out.flush(make);
        started = true;
        this.readList(child as Element, depth + 1, inner);
      } else if (this.isBlockTag(tag) && tag !== '') {
        if (started) {
          this.out.flush(make);
        }
        this.walkChildren(child, inner);
        this.out.lineBreakIfContent(inner.format);
      } else {
        this.walk(child, inner);
      }
    }
    this.out.flush(make, !started);
  }
}

/** `colspan` or `rowspan` written as a whole number, held to the limit. */
function readSpan(
  element: Element,
  name: 'colspan' | 'rowspan',
): number | undefined {
  const value = element.getAttribute(name)?.trim() ?? '';
  return /^\d{1,6}$/.test(value) ? cellSpan(Number(value)) : undefined;
}

/**
 * Reads pasted or stored HTML into blocks, dropping everything the model cannot hold (see the top
 * of this file for the list). Always returns at least one block.
 */
export function andesRichTextFromHtml(html: string): AndesRichTextBlock[] {
  if (typeof DOMParser === 'undefined') {
    return fallbackFromHtml(html);
  }
  const document = new DOMParser().parseFromString(html, 'text/html');
  const reader = new HtmlReader();
  const root: Context = { format: { marks: [] }, quote: false, depth: 0 };
  reader.walkChildren(document.body, root);
  reader.out.flush((runs) => makeBlock('paragraph', runs));
  const blocks = reader.out.blocks;
  return normalizeRegions(
    normalizeTables(fixListDepths(blocks.length > 0 ? blocks : [paragraph()])),
  );
}

/** Without a DOM (server rendering): tags are stripped and the text kept as paragraphs. */
function fallbackFromHtml(html: string): AndesRichTextBlock[] {
  let text = '';
  let inTag = false;
  for (const char of html) {
    if (char === '<') {
      inTag = true;
      text += '\n';
    } else if (char === '>') {
      inTag = false;
    } else if (!inTag) {
      text += char;
    }
  }
  const decoded = text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
  const lines = decoded
    .split('\n')
    .map((line) => cleanText(line).trim())
    .filter((line) => line !== '');
  return lines.length > 0
    ? lines.map((line) => paragraph(line))
    : [paragraph()];
}

/** The HTML again, reduced to the allowed tags and attributes. */
export function andesRichTextSanitizeHtml(
  html: string,
  options: AndesRichTextHtmlOptions = {},
): string {
  return andesRichTextToHtml(andesRichTextFromHtml(html), options);
}
