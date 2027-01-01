import {
  AndesRichTextAlign,
  AndesRichTextBlock,
  AndesRichTextBlockExtra,
  AndesRichTextBlockType,
  AndesRichTextButton,
  AndesRichTextCell,
  AndesRichTextHeadingLevel,
  AndesRichTextImage,
  AndesRichTextImageAlign,
  AndesRichTextListKind,
  AndesRichTextMark,
  AndesRichTextSocialLink,
  AndesRichTextTemplateMarker,
  ANDES_RICH_TEXT_MARKS,
  fixListDepths,
  isDocumentEmpty,
  makeAtomRun,
  makeBlock,
  makeRun,
  normalizeRegions,
  normalizeTables,
  ANDES_RICH_TEXT_LAYOUT_KEYS,
  AndesRichTextRegion,
  AndesRichTextSignature,
  AndesRichTextTone,
  paragraph,
  stripAtomCharacters,
  cellSpan,
  clampFontSize,
} from './rich-text-model';
import { andesTemplateIsPath } from './rich-text-template';
import {
  andesRichTextSanitizeColor,
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeLink,
} from './rich-text-url';

/** A run in JSON: text, or a typed inline node (`{ type: 'variable', path }`). */
export interface AndesRichTextJsonRun {
  text?: string | undefined;
  type?: 'variable' | undefined;
  path?: string | undefined;
  filters?: string | undefined;
  fallback?: string | undefined;
  marks?: AndesRichTextMark[] | undefined;
  href?: string | undefined;
  color?: string | undefined;
  highlight?: string | undefined;
  fontSize?: number | undefined;
}

/** The serialisable shape of a block: plain data, safe to store. */
export interface AndesRichTextJsonBlock {
  type: AndesRichTextBlockType;
  level?: AndesRichTextHeadingLevel | undefined;
  list?: AndesRichTextListKind | undefined;
  depth?: number | undefined;
  checked?: boolean | undefined;
  language?: string | undefined;
  align?: AndesRichTextAlign | undefined;
  image?: AndesRichTextImage | undefined;
  cell?: AndesRichTextCell | undefined;
  template?: AndesRichTextTemplateMarker | undefined;
  button?: AndesRichTextButton | undefined;
  height?: number | undefined;
  social?: AndesRichTextSocialLink[] | undefined;
  signature?: AndesRichTextSignature | undefined;
  region?: AndesRichTextRegion | undefined;
  indent?: number | undefined;
  hanging?: boolean | undefined;
  spaceBefore?: number | undefined;
  spaceAfter?: number | undefined;
  keepNext?: boolean | undefined;
  breakBefore?: boolean | undefined;
  tone?: AndesRichTextTone | undefined;
  runs: AndesRichTextJsonRun[];
}

export interface AndesRichTextJson {
  version: 1;
  blocks: AndesRichTextJsonBlock[];
}

const TYPES: readonly AndesRichTextBlockType[] = [
  'paragraph',
  'heading',
  'quote',
  'list-item',
  'code',
  'divider',
  'image',
  'table-cell',
  'template',
  'button',
  'spacer',
  'page-break',
  'social',
  'signature',
  'toc',
];

/** A stored cell's spans and widths, each held to numbers in range. */
function readSpans(
  cell: Record<string, unknown>,
): Pick<AndesRichTextCell, 'colspan' | 'rowspan' | 'widths'> {
  const span = (value: unknown) =>
    typeof value === 'number' ? cellSpan(value) : undefined;
  const colspan = span(cell['colspan']);
  const rowspan = span(cell['rowspan']);
  const stored = Array.isArray(cell['widths'])
    ? (cell['widths'] as unknown[])
    : [];
  const widths = Array.from({ length: colspan ?? 0 }, (_, i) => {
    const width = stored[i];
    return typeof width === 'number' && width > 0 && width <= 100 ? width : 0;
  });
  return {
    ...(colspan ? { colspan } : {}),
    ...(rowspan ? { rowspan } : {}),
    ...(widths.some((w) => w > 0) ? { widths } : {}),
  };
}

/** The document as plain data (`JSON.stringify` it to store it). */
export function andesRichTextToJson(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextJson {
  return {
    version: 1,
    blocks: (isDocumentEmpty(blocks) ? [] : blocks).map((block) => {
      const out: AndesRichTextJsonBlock = {
        type: block.type,
        runs: block.runs.map((run) => {
          const item: AndesRichTextJsonRun = run.atom
            ? {
                type: 'variable',
                path: run.atom.path,
                ...(run.atom.filters ? { filters: run.atom.filters } : {}),
                ...(run.atom.fallback ? { fallback: run.atom.fallback } : {}),
              }
            : { text: run.text };
          if (run.marks.length > 0) {
            item.marks = [...run.marks];
          }
          if (run.href !== undefined) {
            item.href = run.href;
          }
          if (run.color) item.color = run.color;
          if (run.highlight) item.highlight = run.highlight;
          if (run.fontSize) item.fontSize = run.fontSize;
          return item;
        }),
      };
      if (block.level !== undefined) out.level = block.level;
      if (block.list !== undefined) out.list = block.list;
      if (block.depth !== undefined && block.depth > 0) out.depth = block.depth;
      if (block.checked) out.checked = true;
      if (block.language) out.language = block.language;
      if (block.align) out.align = block.align;
      if (block.image) out.image = { ...block.image };
      if (block.cell) out.cell = { ...block.cell };
      if (block.template) out.template = { ...block.template };
      if (block.button) out.button = { ...block.button };
      if (block.type === 'spacer') out.height = block.height;
      if (block.social) out.social = block.social.map((item) => ({ ...item }));
      if (block.signature) out.signature = { ...block.signature };
      if (block.region) {
        out.region = {
          ...block.region,
          ...(block.region.widths ? { widths: [...block.region.widths] } : {}),
        };
      }
      for (const key of ANDES_RICH_TEXT_LAYOUT_KEYS) {
        if (block[key] !== undefined) {
          (out as unknown as Record<string, unknown>)[key] = block[key];
        }
      }
      return out;
    }),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Reads stored JSON (an object or a string) back into blocks. Nothing is trusted: unknown block
 * types, marks and malformed runs are dropped, and every link goes through the URL check.
 */
export function andesRichTextFromJson(
  input: unknown,
): AndesRichTextBlock[] | null {
  let data = input;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!isRecord(data) || !Array.isArray(data['blocks'])) {
    return null;
  }
  const blocks: AndesRichTextBlock[] = [];
  for (const raw of data['blocks'] as unknown[]) {
    if (!isRecord(raw)) {
      continue;
    }
    const type = raw['type'];
    if (
      typeof type !== 'string' ||
      !TYPES.includes(type as AndesRichTextBlockType)
    ) {
      continue;
    }
    const runs = Array.isArray(raw['runs'])
      ? (raw['runs'] as unknown[]).flatMap((entry) => {
          if (
            !isRecord(entry) ||
            (typeof entry['text'] !== 'string' && entry['type'] !== 'variable')
          ) {
            return [];
          }
          const marks = Array.isArray(entry['marks'])
            ? (entry['marks'] as unknown[]).filter(
                (mark): mark is AndesRichTextMark =>
                  typeof mark === 'string' &&
                  ANDES_RICH_TEXT_MARKS.includes(mark as AndesRichTextMark),
              )
            : [];
          const href =
            typeof entry['href'] === 'string'
              ? (andesRichTextSanitizeLink(entry['href']) ?? undefined)
              : undefined;
          const style = {
            color: andesRichTextSanitizeColor(str(entry['color'])) ?? undefined,
            highlight:
              andesRichTextSanitizeColor(str(entry['highlight'])) ?? undefined,
            fontSize: clampFontSize(entry['fontSize']),
          };
          if (entry['type'] === 'variable') {
            const path = str(entry['path']);
            return path && andesTemplateIsPath(path)
              ? [
                  makeAtomRun(
                    {
                      kind: 'variable',
                      path,
                      filters: str(entry['filters'])?.slice(0, 200),
                      fallback: str(entry['fallback'])?.slice(0, 500),
                    },
                    marks,
                    href,
                    style,
                  ),
                ]
              : [];
          }
          return [
            makeRun(
              stripAtomCharacters(String(entry['text'])),
              marks,
              href,
              style,
            ),
          ];
        })
      : [];
    const level = raw['level'];
    const list = raw['list'];
    const language = raw['language'];
    const extra = readExtra(raw);
    if (extra === null) {
      continue;
    }
    blocks.push(
      makeBlock(type as AndesRichTextBlockType, runs, {
        level: level === 2 || level === 3 ? level : 1,
        list: list === 'ordered' || list === 'task' ? list : 'bullet',
        depth: typeof raw['depth'] === 'number' ? raw['depth'] : 0,
        checked: raw['checked'] === true,
        language:
          typeof language === 'string' &&
          /^[A-Za-z0-9+#._-]{1,32}$/.test(language)
            ? language
            : undefined,
        ...extra,
      }),
    );
  }
  return normalizeRegions(
    normalizeTables(fixListDepths(blocks.length > 0 ? blocks : [paragraph()])),
  );
}

function str(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function num(value: unknown, min: number, max: number): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(value, max))
    : undefined;
}

const ALIGNS: readonly string[] = ['left', 'center', 'right', 'justify'];
const IMAGE_ALIGNS: readonly string[] = [
  'left',
  'center',
  'right',
  'full',
  'float-left',
  'float-right',
];

/** The checked object attributes of a stored block; `null` drops a broken object block. */
function readExtra(
  raw: Record<string, unknown>,
): AndesRichTextBlockExtra | null {
  const extra: {
    -readonly [K in keyof AndesRichTextBlockExtra]: AndesRichTextBlockExtra[K];
  } = {};
  const align = str(raw['align']);
  if (align && ALIGNS.includes(align)) {
    extra.align = align as AndesRichTextAlign;
  }
  const type = raw['type'];
  if (type === 'image') {
    const image = isRecord(raw['image']) ? raw['image'] : null;
    const src = andesRichTextSanitizeImageSrc(str(image?.['src']));
    if (!image || src === null) {
      return null;
    }
    const imageAlign = str(image['align']);
    const href = andesRichTextSanitizeLink(str(image['href']));
    const caption = str(image['caption']);
    const width = num(image['width'], 16, 4000);
    extra.image = {
      src,
      alt: (str(image['alt']) ?? '').slice(0, 500),
      ...(width ? { width: Math.round(width) } : {}),
      ...(imageAlign && IMAGE_ALIGNS.includes(imageAlign)
        ? { align: imageAlign as AndesRichTextImageAlign }
        : {}),
      ...(caption ? { caption: caption.slice(0, 500) } : {}),
      ...(href ? { href } : {}),
    };
  }
  if (type === 'table-cell') {
    const cell = isRecord(raw['cell']) ? raw['cell'] : null;
    const table = str(cell?.['table']);
    const row = num(cell?.['row'], 0, 10000);
    const col = num(cell?.['col'], 0, 100);
    if (!cell || !table || row === undefined || col === undefined) {
      return null;
    }
    const each = str(cell['each']);
    const width = num(cell['width'], 1, 100);
    extra.cell = {
      table,
      row: Math.trunc(row),
      col: Math.trunc(col),
      ...(cell['header'] === true ? { header: true } : {}),
      ...readSpans(cell),
      ...(each ? { each: each.slice(0, 200) } : {}),
      ...(width ? { width } : {}),
    };
  }
  if (type === 'template') {
    const marker = isRecord(raw['template']) ? raw['template'] : null;
    const kind = str(marker?.['kind']);
    if (!kind || !['if', 'else', 'end', 'each'].includes(kind)) {
      return null;
    }
    const expr = str(marker?.['expr']);
    extra.template = {
      kind: kind as AndesRichTextTemplateMarker['kind'],
      ...(expr ? { expr: expr.slice(0, 300) } : {}),
    };
  }
  if (type === 'button') {
    const button = isRecord(raw['button']) ? raw['button'] : null;
    if (!button) {
      return null;
    }
    const buttonAlign = str(button['align']);
    const color = andesRichTextSanitizeColor(str(button['color']));
    const textColor = andesRichTextSanitizeColor(str(button['textColor']));
    extra.button = {
      label: (str(button['label']) ?? '').slice(0, 200),
      href: andesRichTextSanitizeLink(str(button['href'])) ?? '',
      ...(buttonAlign === 'left' ||
      buttonAlign === 'right' ||
      buttonAlign === 'center'
        ? { align: buttonAlign }
        : {}),
      ...(color ? { color } : {}),
      ...(textColor ? { textColor } : {}),
    };
  }
  const region = isRecord(raw['region']) ? raw['region'] : null;
  if (region && typeof region['id'] === 'string') {
    const cols = num(region['cols'], 1, 4) ?? 1;
    const widths = Array.isArray(region['widths'])
      ? (region['widths'] as unknown[]).filter(
          (w): w is number => typeof w === 'number' && w > 0,
        )
      : [];
    const valign = str(region['valign']);
    const gap = num(region['gap'], 0, 96);
    extra.region = {
      id: region['id'].slice(0, 64),
      col: Math.trunc(num(region['col'], 0, cols - 1) ?? 0),
      cols: Math.trunc(cols),
      ...(widths.length === cols ? { widths } : {}),
      ...(gap !== undefined ? { gap } : {}),
      ...(valign === 'middle' || valign === 'bottom' ? { valign } : {}),
      ...(region['border'] === true ? { border: true } : {}),
    };
  }
  const indent = num(raw['indent'], 0, 8);
  if (indent) extra.indent = Math.trunc(indent);
  if (raw['hanging'] === true) extra.hanging = true;
  const before = num(raw['spaceBefore'], 0, 200);
  if (before !== undefined) extra.spaceBefore = before;
  const after = num(raw['spaceAfter'], 0, 200);
  if (after !== undefined) extra.spaceAfter = after;
  if (raw['keepNext'] === true) extra.keepNext = true;
  if (raw['breakBefore'] === true) extra.breakBefore = true;
  const tone = str(raw['tone']);
  if (
    tone &&
    ['neutral', 'info', 'success', 'warning', 'danger'].includes(tone)
  ) {
    extra.tone = tone as AndesRichTextTone;
  }
  if (type === 'signature') {
    const sig = isRecord(raw['signature']) ? raw['signature'] : null;
    if (!sig) {
      return null;
    }
    const image = andesRichTextSanitizeImageSrc(str(sig['image']));
    const line = str(sig['line']);
    const align = str(sig['align']);
    extra.signature = {
      name: (str(sig['name']) ?? '').slice(0, 200),
      ...(str(sig['role']) ? { role: str(sig['role'])?.slice(0, 200) } : {}),
      ...(str(sig['date']) ? { date: str(sig['date'])?.slice(0, 200) } : {}),
      ...(image ? { image } : {}),
      ...(line === 'dashed' || line === 'none' || line === 'solid'
        ? { line }
        : {}),
      ...(align === 'center' || align === 'right' || align === 'left'
        ? { align }
        : {}),
    };
  }
  if (type === 'spacer') {
    extra.height = num(raw['height'], 4, 400) ?? 24;
  }
  if (type === 'social') {
    const list = Array.isArray(raw['social']) ? raw['social'] : [];
    extra.social = list.flatMap((item) => {
      if (!isRecord(item)) return [];
      const href = andesRichTextSanitizeLink(str(item['href']));
      const label = str(item['label']);
      return href && label ? [{ label: label.slice(0, 80), href }] : [];
    });
  }
  return extra;
}
