/**
 * Markdown in and out of the document model.
 *
 * Supported: paragraphs (a line ending in a backslash is a line break), headings `#` to `###`
 * (deeper ones read as level 3), block quotes, bullet, numbered and task lists (nested by
 * indentation), fenced code with a language, `---` dividers, and inline `**bold**`, `*italic*`,
 * `~~strike~~`, `` `code` ``, `[links](url)` and `<u>underline</u>`, images on a line of their
 * own (`![alt](src "caption")`), tables (`| a | b |` with a `| --- |` line), variables as
 * `{{ path | filters }}` tokens and logic markers as lines of their own (`{{#if x}}`,
 * `{{/if}}`; a repeated table row is written between `{{#each}}` and `{{/each}}` lines and read
 * back as one table). Links are checked with `andesRichTextSanitizeLink`. Raw HTML other than
 * `<u>` is kept as literal text. Markdown has no alignment, colours, buttons or spacers: a
 * button is written as a link, a spacer as nothing and a page break as `<!-- pagebreak -->`.
 * Columns are written one after the other (the first column, then the next), a signature as a
 * line, the name in bold, the role and the date, and a table of contents as `<!-- toc -->`;
 * indentation, spacing and callout tones are left out.
 */
import {
  AndesRichTextBlock,
  AndesRichTextCell,
  AndesRichTextHeadingLevel,
  AndesRichTextListKind,
  AndesRichTextMark,
  AndesRichTextRun,
  andesRichTextBlockId,
  atomToken,
  blockText,
  clampDepth,
  fixListDepths,
  isDocumentEmpty,
  makeAtomRun,
  makeBlock,
  makeRun,
  normalizeRuns,
  normalizeTables,
  paragraph,
  stripAtomCharacters,
  tableGrid,
} from './rich-text-model';
import {
  andesTemplateClosers,
  andesTemplateMarkerToken,
  andesTemplateParseBlock,
  andesTemplateParseVariable,
  andesTemplateTokens,
} from './rich-text-template';
import {
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeLink,
} from './rich-text-url';
import { present } from './present';

// ---------------------------------------------------------------- output

const ESCAPED = '\\`*_{}[]<>~|';

function escapeText(text: string): string {
  let out = '';
  for (const char of text) {
    out += ESCAPED.includes(char) ? `\\${char}` : char;
  }
  return out;
}

/** Escapes text but leaves its `{{ tokens }}` as they are. */
function escapeKeepingTokens(text: string): string {
  let out = '';
  let from = 0;
  for (const token of andesTemplateTokens(text)) {
    out +=
      escapeText(text.slice(from, token.start)) +
      text.slice(token.start, token.end);
    from = token.end;
  }
  return out + escapeText(text.slice(from));
}

/** Escapes what would start a block when it opens a line. */
function escapeLineStart(text: string): string {
  if (
    text.startsWith('#') ||
    text.startsWith('>') ||
    text.startsWith('+') ||
    text.startsWith('-')
  ) {
    return `\\${text}`;
  }
  let digits = 0;
  while (
    digits < text.length &&
    (text[digits] ?? '') >= '0' &&
    (text[digits] ?? '') <= '9'
  ) {
    digits += 1;
  }
  if (digits > 0 && (text[digits] === '.' || text[digits] === ')')) {
    return `${text.slice(0, digits)}\\${text.slice(digits)}`;
  }
  return text;
}

function codeSpan(text: string): string {
  let longest = 0;
  let current = 0;
  for (const char of text) {
    current = char === '`' ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  const fence = '`'.repeat(longest + 1);
  const pad =
    text.startsWith('`') ||
    text.endsWith('`') ||
    (text.startsWith(' ') && text.endsWith(' ') && text.trim() !== '')
      ? ' '
      : '';
  return `${fence}${pad}${text}${pad}${fence}`;
}

const DELIMITER: Record<
  Exclude<AndesRichTextMark, 'code' | 'underline'>,
  string
> = {
  bold: '**',
  italic: '*',
  strike: '~~',
};

/** Marks written as paired delimiters, outermost first. */
const NESTING: readonly AndesRichTextMark[] = [
  'underline',
  'strike',
  'bold',
  'italic',
];

function closer(mark: AndesRichTextMark): string {
  return mark === 'underline'
    ? '</u>'
    : DELIMITER[mark as keyof typeof DELIMITER];
}

function opener(mark: AndesRichTextMark): string {
  return mark === 'underline'
    ? '<u>'
    : DELIMITER[mark as keyof typeof DELIMITER];
}

function urlText(url: string): string {
  return url.replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
}

function inlineMarkdown(runs: readonly AndesRichTextRun[]): string {
  let out = '';
  const open: AndesRichTextMark[] = [];
  const closeDown = (to: number) => {
    // Delimiters may not touch whitespace inside: move trailing spaces after the closers.
    if (open.length <= to) {
      return;
    }
    const trailing = /[ \t]*$/.exec(out)?.[0] ?? '';
    out = out.slice(0, out.length - trailing.length);
    while (open.length > to) {
      out += closer(open.pop() as AndesRichTextMark);
    }
    out += trailing;
  };
  let link: string | undefined;
  let linkStart = 0;
  const endLink = () => {
    if (link !== undefined) {
      closeDown(0);
      const inner = out.slice(linkStart);
      const trailing = /[ \t]*$/.exec(inner)?.[0] ?? '';
      out = `${out.slice(0, linkStart)}[${inner.slice(0, inner.length - trailing.length)}](${urlText(link)})${trailing}`;
      link = undefined;
    }
  };
  for (const run of runs) {
    const text = run.atom
      ? atomToken(run.atom)
      : run.marks.includes('code')
        ? codeSpan(run.text.replace(/\n/g, ' '))
        : escapeText(run.text).replace(/\n/g, '\\\n');
    let body = text;
    if (run.href !== link) {
      endLink();
      closeDown(0);
      if (run.href !== undefined) {
        // Spaces before the link text belong outside the brackets.
        const lead = /^ */.exec(text)?.[0] ?? '';
        if (text.trim() !== '') {
          out += lead;
          body = text.slice(lead.length);
        }
        link = run.href;
        linkStart = out.length;
      }
    }
    const marks = NESTING.filter((mark) => run.marks.includes(mark));
    let common = 0;
    while (common < open.length && open[common] === marks[common]) {
      common += 1;
    }
    closeDown(common);
    const lead = /^ */.exec(body)?.[0] ?? '';
    if (common < marks.length && lead !== '' && body.trim() !== '') {
      out += lead;
      body = body.slice(lead.length);
    }
    for (let i = common; i < marks.length; i++) {
      out += opener(present(marks[i]));
      open.push(present(marks[i]));
    }
    out += body;
  }
  closeDown(0);
  endLink();
  return out;
}

/** Writes the blocks as Markdown. */
export function andesRichTextToMarkdown(
  blocks: readonly AndesRichTextBlock[],
): string {
  if (isDocumentEmpty(blocks)) {
    return '';
  }
  const parts: string[] = [];
  const counters: number[] = [];
  const indentStack: number[] = [];
  const closers = andesTemplateClosers(blocks);
  for (let i = 0; i < blocks.length; i++) {
    const block = present(blocks[i]);
    const previous = blocks[i - 1];
    const family = (item?: AndesRichTextBlock) =>
      item?.list === 'ordered' ? 'ordered' : 'bullet';
    const sameList =
      block.type === 'list-item' &&
      previous?.type === 'list-item' &&
      ((block.depth ?? 0) > 0 || family(block) === family(previous));
    const sameQuote = block.type === 'quote' && previous?.type === 'quote';
    const separator =
      i === 0 ? '' : sameList ? '\n' : sameQuote ? '\n>\n' : '\n\n';
    let line = '';
    switch (block.type) {
      case 'paragraph':
        line = escapeLineStart(inlineMarkdown(block.runs));
        break;
      case 'heading':
        line = `${'#'.repeat(block.level ?? 1)} ${inlineMarkdown(block.runs)}`;
        break;
      case 'quote':
        line = `> ${escapeLineStart(inlineMarkdown(block.runs)).replace(/\n/g, '\n> ')}`;
        break;
      case 'code': {
        const text = blockText(block);
        let longest = 2;
        let current = 0;
        for (const char of text) {
          current = char === '`' ? current + 1 : 0;
          longest = Math.max(longest, current);
        }
        const fence = '`'.repeat(longest + 1);
        line = `${fence}${block.language ?? ''}\n${text}${text === '' ? '' : '\n'}${fence}`;
        break;
      }
      case 'divider':
        line = '---';
        break;
      case 'image': {
        const image = block.image;
        const src = andesRichTextSanitizeImageSrc(image?.src);
        if (image && src) {
          const title = image.caption
            ? ` "${image.caption.replace(/"/g, '\\"')}"`
            : '';
          line = `![${escapeText(image.alt)}](${urlText(src)}${title})`;
          if (image.href) {
            line = `[${line}](${urlText(image.href)})`;
          }
        }
        break;
      }
      case 'table-cell': {
        let end = i;
        while (
          end + 1 < blocks.length &&
          present(blocks[end + 1]).type === 'table-cell' &&
          present(blocks[end + 1]).cell?.table === block.cell?.table
        ) {
          end += 1;
        }
        line = tableMarkdown(blocks.slice(i, end + 1));
        i = end;
        break;
      }
      case 'template':
        line = block.template
          ? andesTemplateMarkerToken(block.template, closers.get(block.id))
          : '';
        break;
      case 'button':
        line = block.button
          ? `[${escapeText(block.button.label)}](${urlText(block.button.href)})`
          : '';
        break;
      case 'social':
        line = (block.social ?? [])
          .map((item) => `[${escapeText(item.label)}](${urlText(item.href)})`)
          .join(' · ');
        break;
      case 'page-break':
        line = '<!-- pagebreak -->';
        break;
      case 'toc':
        line = '<!-- toc -->';
        break;
      case 'signature': {
        const sig = block.signature;
        line = sig
          ? [
              '\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_',
              sig.name ? `**${escapeKeepingTokens(sig.name)}**` : '',
              sig.role ? escapeKeepingTokens(sig.role) : '',
              sig.date ? escapeKeepingTokens(sig.date) : '',
            ]
              .filter(Boolean)
              .join('\\\n')
          : '';
        break;
      }
      case 'spacer':
        continue;
      case 'list-item': {
        const depth = block.depth ?? 0;
        if (!sameList) {
          counters.length = 0;
          indentStack.length = 0;
        }
        counters.length = depth + 1;
        const kind = block.list ?? 'bullet';
        const n =
          kind === 'ordered'
            ? (counters[depth] = (counters[depth] ?? 0) + 1)
            : 0;
        if (kind !== 'ordered') {
          counters[depth] = 0;
        }
        const marker =
          kind === 'ordered'
            ? `${n}. `
            : kind === 'task'
              ? `- [${block.checked ? 'x' : ' '}] `
              : '- ';
        line = `${'    '.repeat(depth)}${marker}${inlineMarkdown(block.runs).replace(/\n/g, `\n${'    '.repeat(depth)}  `)}`;
        break;
      }
    }
    parts.push(separator + line);
  }
  return parts.join('');
}

function cellMarkdown(cell: AndesRichTextBlock): string {
  const text = inlineMarkdown(cell.runs).replace(/\\\n/g, '<br>');
  return text === '' ? ' ' : text;
}

/** A table as a GitHub table; a header row is made up (empty) when the table has none. */
function tableMarkdown(cells: readonly AndesRichTextBlock[]): string {
  // Markdown has no merged cells: a covered place is written as an empty one.
  const rows = tableGrid(cells);
  const width = rows[0]?.length ?? 0;
  const line = (row: readonly (AndesRichTextBlock | undefined)[]) =>
    `| ${Array.from(row, (cell) => (cell ? cellMarkdown(cell) : ' ')).join(' | ')} |`;
  const rule = `| ${new Array(width)
    .fill(0)
    .map((_, c) => {
      const align = present(rows[0])[c]?.align;
      return align === 'center' ? ':---:' : align === 'right' ? '---:' : '---';
    })
    .join(' | ')} |`;
  const headed = present(rows[0]).every((cell) => !cell || cell.cell?.header);
  const out: string[] = headed
    ? [line(present(rows[0])), rule]
    : [
        `| ${new Array(width).fill(' ').join(' | ')} |`,
        rule,
        line(present(rows[0])),
      ];
  for (const row of rows.slice(1)) {
    const each = row.find((cell) => cell)?.cell?.each;
    if (each) {
      out.push(`{{#each ${each}}}`, line(row), '{{/each}}');
    } else {
      out.push(line(row));
    }
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- input

const PUNCTUATION = '\\`*_{}[]()<>#+-.!~|"\'';

function isSpace(char: string | undefined): boolean {
  return char === undefined || char === ' ' || char === '\t' || char === '\n';
}

function isAlnum(char: string | undefined): boolean {
  return char !== undefined && /[\p{L}\p{N}]/u.test(char);
}

/** Finds `marker` closing an emphasis opened at `from`, skipping escapes and code spans. */
function findCloser(source: string, marker: string, from: number): number {
  let i = from;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\') {
      i += 2;
      continue;
    }
    if (char === '`') {
      let ticks = 0;
      while (source[i + ticks] === '`') {
        ticks += 1;
      }
      const end = source.indexOf('`'.repeat(ticks), i + ticks);
      i = end === -1 ? i + ticks : end + ticks;
      continue;
    }
    if (source.startsWith(marker, i) && i > from && !isSpace(source[i - 1])) {
      const single = marker.length === 1;
      const doubled = single && source[i + 1] === marker;
      if (doubled) {
        i += 2;
        continue;
      }
      if (marker[0] === '_' && isAlnum(source[i + marker.length])) {
        i += 1;
        continue;
      }
      return i;
    }
    i += 1;
  }
  return -1;
}

const CODE_BLOCK_LANGUAGE = /^[A-Za-z0-9+#._-]{1,32}$/;

function parseInline(source: string): AndesRichTextRun[] {
  const runs: AndesRichTextRun[] = [];
  const walk = (
    text: string,
    marks: readonly AndesRichTextMark[],
    href: string | undefined,
  ) => {
    let buffer = '';
    const flush = () => {
      if (buffer !== '') {
        runs.push(makeRun(stripAtomCharacters(buffer), marks, href));
        buffer = '';
      }
    };
    let i = 0;
    while (i < text.length) {
      const char = text[i];
      if (char === '{' && text[i + 1] === '{') {
        const close = text.indexOf('}}', i + 2);
        const variable =
          close === -1
            ? null
            : andesTemplateParseVariable(text.slice(i + 2, close));
        if (variable) {
          flush();
          runs.push(makeAtomRun(variable, marks, href));
          i = close + 2;
          continue;
        }
      }
      if (char === '\\' && i + 1 < text.length) {
        const next = text[i + 1];
        if (next === '\n') {
          buffer += '\n';
          i += 2;
          continue;
        }
        if (PUNCTUATION.includes(present(next))) {
          buffer += next;
          i += 2;
          continue;
        }
      }
      if (char === '`') {
        let ticks = 0;
        while (text[i + ticks] === '`') {
          ticks += 1;
        }
        const end = text.indexOf('`'.repeat(ticks), i + ticks);
        if (end !== -1 && text[end + ticks] !== '`') {
          flush();
          let code = text.slice(i + ticks, end).replace(/\n/g, ' ');
          if (
            code.length > 1 &&
            code.startsWith(' ') &&
            code.endsWith(' ') &&
            code.trim() !== ''
          ) {
            code = code.slice(1, -1);
          }
          runs.push(makeRun(code, [...marks, 'code'], href));
          i = end + ticks;
          continue;
        }
        buffer += '`'.repeat(ticks);
        i += ticks;
        continue;
      }
      if (char === '[') {
        const link = readLink(text, i);
        if (link) {
          flush();
          walk(link.label, marks, link.href);
          i = link.end;
          continue;
        }
      }
      if (text.startsWith('<u>', i)) {
        const end = text.indexOf('</u>', i + 3);
        if (end !== -1) {
          flush();
          walk(text.slice(i + 3, end), [...marks, 'underline'], href);
          i = end + 4;
          continue;
        }
      }
      if (char === '*' || char === '_' || char === '~') {
        let count = 0;
        while (text[i + count] === char) {
          count += 1;
        }
        const leftFlanking = !isSpace(text[i + count]);
        const intraword = char === '_' && isAlnum(text[i - 1]);
        if (leftFlanking && !intraword) {
          const sizes = char === '~' ? [2] : [3, 2, 1];
          let matched = false;
          for (const size of sizes) {
            if (size > count) {
              continue;
            }
            const marker = char.repeat(size);
            const close = findCloser(text, marker, i + size);
            if (close === -1) {
              continue;
            }
            flush();
            const added: AndesRichTextMark[] =
              char === '~'
                ? ['strike']
                : size === 3
                  ? ['bold', 'italic']
                  : size === 2
                    ? ['bold']
                    : ['italic'];
            walk(text.slice(i + size, close), [...marks, ...added], href);
            i = close + size;
            matched = true;
            break;
          }
          if (matched) {
            continue;
          }
        }
        buffer += char.repeat(count);
        i += count;
        continue;
      }
      buffer += char;
      i += 1;
    }
    flush();
  };
  walk(source, [], undefined);
  return normalizeRuns(runs);
}

function readLink(
  text: string,
  start: number,
): { label: string; href: string; end: number } | null {
  let depth = 0;
  let close = -1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '\\') {
      i += 1;
    } else if (text[i] === '[') {
      depth += 1;
    } else if (text[i] === ']') {
      depth -= 1;
      if (depth === 0) {
        close = i;
        break;
      }
    }
  }
  if (close === -1 || text[close + 1] !== '(') {
    return null;
  }
  let level = 0;
  let end = -1;
  for (let i = close + 1; i < text.length; i++) {
    if (text[i] === '(') {
      level += 1;
    } else if (text[i] === ')') {
      level -= 1;
      if (level === 0) {
        end = i;
        break;
      }
    }
  }
  if (end === -1) {
    return null;
  }
  const label = text.slice(start + 1, close);
  let target = text.slice(close + 2, end).trim();
  // An address in angle brackets ends at its ">": a title may follow it.
  const bracket = target.startsWith('<') ? target.indexOf('>') : -1;
  if (bracket !== -1) {
    target = target.slice(1, bracket);
  } else {
    const space = target.indexOf(' ');
    target = space === -1 ? target : target.slice(0, space);
  }
  const href = andesRichTextSanitizeLink(target);
  return label === '' || href === null ? null : { label, href, end: end + 1 };
}

function isFence(
  line: string,
): { char: string; size: number; info: string; indent: number } | null {
  const trimmed = line.trimStart();
  const indent = line.length - trimmed.length;
  if (indent > 3) {
    return null;
  }
  const char = trimmed[0];
  if (char !== '`' && char !== '~') {
    return null;
  }
  let size = 0;
  while (trimmed[size] === char) {
    size += 1;
  }
  if (size < 3) {
    return null;
  }
  const info = trimmed.slice(size).trim();
  if (char === '`' && info.includes('`')) {
    return null;
  }
  return { char, size, info, indent };
}

function isDividerLine(line: string): boolean {
  const compact = line.replace(/[ \t]/g, '');
  return (
    compact.length >= 3 &&
    (compact === '-'.repeat(compact.length) ||
      compact === '*'.repeat(compact.length) ||
      compact === '_'.repeat(compact.length))
  );
}

function headingOf(
  line: string,
): { level: AndesRichTextHeadingLevel; text: string } | null {
  let size = 0;
  while (size < line.length && line[size] === '#') {
    size += 1;
  }
  if (size === 0 || size > 6 || (line[size] !== ' ' && line.length !== size)) {
    return null;
  }
  return {
    level: Math.min(size, 3) as AndesRichTextHeadingLevel,
    text: line
      .slice(size)
      .trim()
      .replace(/\s+#+\s*$/, ''),
  };
}

interface ListLine {
  indent: number;
  kind: AndesRichTextListKind;
  checked: boolean;
  text: string;
}

function listLine(line: string): ListLine | null {
  let indent = 0;
  while (
    indent < line.length &&
    (line[indent] === ' ' || line[indent] === '\t')
  ) {
    indent += line[indent] === '\t' ? 4 : 1;
  }
  const rest = line.trimStart();
  let kind: AndesRichTextListKind;
  let after: string;
  const first = rest[0];
  if ((first === '-' || first === '*' || first === '+') && rest[1] === ' ') {
    kind = 'bullet';
    after = rest.slice(2);
  } else {
    let digits = 0;
    while (
      digits < rest.length &&
      (rest[digits] ?? '') >= '0' &&
      (rest[digits] ?? '') <= '9'
    ) {
      digits += 1;
    }
    if (
      digits > 0 &&
      digits <= 9 &&
      (rest[digits] === '.' || rest[digits] === ')') &&
      rest[digits + 1] === ' '
    ) {
      kind = 'ordered';
      after = rest.slice(digits + 2);
    } else {
      return null;
    }
  }
  let checked = false;
  const mark = after.slice(0, 4);
  if (
    kind === 'bullet' &&
    (mark === '[ ] ' || mark === '[x] ' || mark === '[X] ')
  ) {
    kind = 'task';
    checked = mark !== '[ ] ';
    after = after.slice(4);
  }
  return { indent, kind, checked, text: after };
}

/** Reads Markdown into blocks. Always returns at least one block. */
export function andesRichTextFromMarkdown(
  markdown: string,
): AndesRichTextBlock[] {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks: AndesRichTextBlock[] = [];
  let buffer: string[] = [];
  let quoteLines: string[] | null = null;
  let indents: number[] = [];
  let lastItem: ListLine | null = null;
  let itemText: string[] = [];
  let listOpen = false;

  const paragraphText = (parts: string[]) => {
    let text = '';
    parts.forEach((part, i) => {
      const trimmedEnd = part.replace(/^[ \t]+/, '');
      if (i > 0) {
        const previous = parts[i - 1] ?? '';
        text += previous.endsWith('\\') || previous.endsWith('  ') ? '\n' : ' ';
      }
      text += trimmedEnd.endsWith('  ') ? trimmedEnd.trimEnd() : trimmedEnd;
    });
    return text;
  };

  const flushParagraph = () => {
    if (buffer.length > 0) {
      blocks.push(makeBlock('paragraph', parseInline(paragraphText(buffer))));
      buffer = [];
    }
  };
  const flushQuote = () => {
    if (quoteLines) {
      let chunk: string[] = [];
      const emit = () => {
        if (chunk.length > 0) {
          blocks.push(makeBlock('quote', parseInline(paragraphText(chunk))));
          chunk = [];
        }
      };
      for (const line of quoteLines) {
        if (line.trim() === '') {
          emit();
        } else {
          chunk.push(line);
        }
      }
      emit();
      quoteLines = null;
    }
  };
  const flushItem = () => {
    const current = lastItem;
    if (current) {
      let depth = indents.findIndex((value) => value >= current.indent);
      if (depth === -1) {
        indents.push(current.indent);
        depth = indents.length - 1;
      } else if (indents[depth] !== current.indent) {
        indents = indents.slice(0, depth);
        indents.push(current.indent);
      } else {
        indents = indents.slice(0, depth + 1);
      }
      blocks.push(
        makeBlock('list-item', parseInline(paragraphText(itemText)), {
          list: current.kind,
          depth: clampDepth(depth),
          checked: current.checked,
        }),
      );
      lastItem = null;
      itemText = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushQuote();
    flushItem();
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const fence = isFence(line);
    if (fence) {
      flushAll();
      listOpen = false;
      indents = [];
      const body: string[] = [];
      i += 1;
      while (i < lines.length) {
        const close = isFence(lines[i] ?? '');
        if (
          close &&
          close.char === fence.char &&
          close.size >= fence.size &&
          close.info === ''
        ) {
          break;
        }
        body.push(
          fence.indent > 0
            ? (lines[i] ?? '').slice(
                Math.min(
                  fence.indent,
                  (lines[i] ?? '').length - (lines[i] ?? '').trimStart().length,
                ),
              )
            : (lines[i] ?? ''),
        );
        i += 1;
      }
      const language = fence.info.split(/\s+/)[0] ?? '';
      const text = body.join('\n');
      blocks.push(
        makeBlock('code', text === '' ? [] : [makeRun(text)], {
          language: CODE_BLOCK_LANGUAGE.test(language) ? language : undefined,
        }),
      );
      continue;
    }
    if (line.trim() === '') {
      flushParagraph();
      flushQuote();
      flushItem();
      continue;
    }
    const special = specialLine(line.trim());
    if (special) {
      flushAll();
      listOpen = false;
      indents = [];
      blocks.push(special);
      continue;
    }
    const tableRow = splitTableRow(line);
    if (
      tableRow &&
      i + 1 < lines.length &&
      isTableRule(lines[i + 1] ?? '', tableRow.length)
    ) {
      flushAll();
      listOpen = false;
      indents = [];
      i = readTable(lines, i, blocks) - 1;
      continue;
    }
    if (isDividerLine(line) && !listLine(line)) {
      flushAll();
      listOpen = false;
      indents = [];
      blocks.push(makeBlock('divider'));
      continue;
    }
    const heading = headingOf(line.trimStart());
    if (heading && line.length - line.trimStart().length <= 3) {
      flushAll();
      listOpen = false;
      indents = [];
      blocks.push(
        makeBlock('heading', parseInline(heading.text), {
          level: heading.level,
        }),
      );
      continue;
    }
    const trimmed = line.trimStart();
    if (trimmed.startsWith('>') && line.length - trimmed.length <= 3) {
      flushParagraph();
      flushItem();
      listOpen = false;
      indents = [];
      quoteLines ??= [];
      const inner = trimmed.slice(1);
      quoteLines.push(inner.startsWith(' ') ? inner.slice(1) : inner);
      continue;
    }
    flushQuote();
    const item = listLine(line);
    if (item) {
      flushParagraph();
      flushItem();
      if (!listOpen) {
        indents = [];
      }
      listOpen = true;
      lastItem = item;
      itemText = [item.text];
      continue;
    }
    if (lastItem) {
      itemText.push(line.trim());
      continue;
    }
    listOpen = false;
    indents = [];
    buffer.push(line);
  }
  flushAll();
  return normalizeTables(
    fixListDepths(blocks.length > 0 ? blocks : [paragraph()]),
  );
}

/** A line that is a block of its own: an image, a logic marker or a page break. */
function specialLine(line: string): AndesRichTextBlock | null {
  if (line === '<!-- pagebreak -->') {
    return makeBlock('page-break');
  }
  if (line === '<!-- toc -->') {
    return makeBlock('toc');
  }
  const tokens = andesTemplateTokens(line);
  if (
    tokens.length === 1 &&
    present(tokens[0]).start === 0 &&
    present(tokens[0]).end === line.length
  ) {
    const marker = andesTemplateParseBlock(present(tokens[0]).inner);
    if (marker) {
      return makeBlock('template', [], { template: marker });
    }
  }
  const linked = line.startsWith('[![');
  const body = linked ? line.slice(1) : line;
  if (!body.startsWith('![')) {
    return null;
  }
  const close = body.indexOf('](');
  const end = body.indexOf(')', close);
  if (close === -1 || end === -1) {
    return null;
  }
  let target = body.slice(close + 2, end).trim();
  let caption: string | undefined;
  const quote = target.indexOf(' "');
  if (quote !== -1 && target.endsWith('"')) {
    caption = target.slice(quote + 2, -1).replace(/\\"/g, '"');
    target = target.slice(0, quote);
  }
  const src = andesRichTextSanitizeImageSrc(
    target.replace(/%20/g, ' ').replace(/%28/g, '(').replace(/%29/g, ')'),
  );
  if (!src) {
    return null;
  }
  let href: string | null = null;
  const rest = body.slice(end + 1);
  if (linked) {
    if (!rest.startsWith('](') || !rest.endsWith(')')) {
      return null;
    }
    href = andesRichTextSanitizeLink(rest.slice(2, -1));
  } else if (rest.trim() !== '') {
    return null;
  }
  return makeBlock('image', [], {
    image: {
      src,
      alt: runsPlain(parseInline(body.slice(2, close))),
      ...(caption ? { caption } : {}),
      ...(href ? { href } : {}),
    },
  });
}

function runsPlain(runs: readonly AndesRichTextRun[]): string {
  return runs
    .map((run) => (run.atom ? atomToken(run.atom) : run.text))
    .join('');
}

/** The cells of a `| a | b |` line, or `null` when it is not a table row. */
function splitTableRow(line: string): string[] | null {
  const text = line.trim();
  if (!text.startsWith('|') || text.length < 2) {
    return null;
  }
  const cells: string[] = [];
  let current = '';
  for (let i = 1; i < text.length; i++) {
    const char = text[i];
    if (char === '\\' && text[i + 1] === '|') {
      current += '\\|';
      i += 1;
      continue;
    }
    if (char === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim() !== '') {
    cells.push(current.trim());
  }
  return cells.length > 0 ? cells : null;
}

function isTableRule(line: string, width: number): boolean {
  const cells = splitTableRow(line);
  return (
    !!cells &&
    cells.length === width &&
    cells.every((cell) => {
      const core = cell.replace(/^:/, '').replace(/:$/, '');
      return core.length >= 1 && core === '-'.repeat(core.length);
    })
  );
}

/** Reads a table starting at `start`; returns the index of the first line after it. */
function readTable(
  lines: readonly string[],
  start: number,
  blocks: AndesRichTextBlock[],
): number {
  const header = splitTableRow(lines[start] ?? '') ?? [];
  const rule = splitTableRow(lines[start + 1] ?? '') ?? [];
  const aligns = rule.map((cell) =>
    cell.startsWith(':') && cell.endsWith(':')
      ? ('center' as const)
      : cell.endsWith(':')
        ? ('right' as const)
        : undefined,
  );
  const table = andesRichTextBlockId();
  const rows: {
    cells: string[];
    header: boolean;
    each?: string | undefined;
  }[] = [];
  if (header.some((cell) => cell.trim() !== '')) {
    rows.push({ cells: header, header: true });
  }
  let i = start + 2;
  let each: string | undefined;
  for (; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim();
    const tokens = andesTemplateTokens(line);
    if (
      tokens.length === 1 &&
      present(tokens[0]).start === 0 &&
      present(tokens[0]).end === line.length
    ) {
      const marker = andesTemplateParseBlock(present(tokens[0]).inner);
      if (marker?.kind === 'each' && splitTableRow(lines[i + 1] ?? '')) {
        each = marker.expr;
        continue;
      }
      if (marker?.kind === 'end' && each !== undefined) {
        each = undefined;
        continue;
      }
    }
    const cells = splitTableRow(lines[i] ?? '');
    if (!cells) {
      break;
    }
    rows.push({ cells, header: false, each });
  }
  rows.forEach((row, r) => {
    for (let c = 0; c < header.length; c++) {
      const text = (row.cells[c] ?? '').split('<br>').join('\\\n');
      const cell: AndesRichTextCell = {
        table,
        row: r,
        col: c,
        ...(row.header ? { header: true } : {}),
        ...(row.each ? { each: row.each } : {}),
      };
      blocks.push(
        makeBlock('table-cell', parseInline(text), { cell, align: aligns[c] }),
      );
    }
  });
  return i;
}
