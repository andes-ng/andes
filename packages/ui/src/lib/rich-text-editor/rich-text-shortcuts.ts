/**
 * Markdown-style shortcuts while typing, and automatic links: pure functions over the state.
 * Each returns the converted state, or `null` when the text does not call for one, so the caller
 * falls back to plain typing. Block shortcuts run before the space or Enter that triggers them
 * (the trigger itself is consumed), which makes Undo bring back the text that was typed.
 */
import {
  AndesRichTextBlock,
  AndesRichTextMark,
  AndesRichTextPolicy,
  AndesRichTextState,
  blockText,
  caret,
  isCollapsed,
  makeBlock,
  makeRun,
  mapRuns,
  marksAt,
  normalizeMarks,
  paragraph,
  retypeBlock,
  sliceRuns,
  spliceRuns,
} from './rich-text-model';
import { andesRichTextSanitizeUrl } from './rich-text-url';
import { present } from './present';

function replaceAt(
  blocks: readonly AndesRichTextBlock[],
  index: number,
  replacement: AndesRichTextBlock[],
): AndesRichTextBlock[] {
  const next = [...blocks];
  next.splice(index, 1, ...replacement);
  return next;
}

/** Whether the caret is at the end of a block whose whole text is `prefix`. */
function onlyPrefix(state: AndesRichTextState): {
  block: AndesRichTextBlock;
  index: number;
  text: string;
} | null {
  if (!isCollapsed(state.selection)) {
    return null;
  }
  const { index, offset } = state.selection.focus;
  const block = present(state.blocks[index]);
  if (block.type === 'divider' || block.type === 'code') {
    return null;
  }
  const text = blockText(block);
  return offset === text.length ? { block, index, text } : null;
}

function isDigits(value: string): boolean {
  return value !== '' && [...value].every((c) => c >= '0' && c <= '9');
}

/**
 * Space after a block prefix typed at the start of an empty paragraph: `#`, `##`, `###`
 * (headings), `>` (quote), `-`, `*`, `+` (bullets), `1.` (ordered), `[]` and `[x]` (tasks, also
 * inside an empty bullet).
 */
export function blockShortcutOnSpace(
  state: AndesRichTextState,
  policy: AndesRichTextPolicy,
): AndesRichTextState | null {
  const found = onlyPrefix(state);
  if (!found) {
    return null;
  }
  const { block, index, text } = found;
  const convert = (next: AndesRichTextBlock): AndesRichTextState => ({
    blocks: replaceAt(state.blocks, index, [next]),
    selection: caret(index, 0),
    pending: null,
  });
  const plain = (
    extra: Parameters<typeof makeBlock>[2],
    type: AndesRichTextBlock['type'],
  ) => convert(makeBlock(type, [], { ...extra, id: block.id }));

  const task =
    text === '[]' || text === '[ ]' || text === '[x]' || text === '[X]';
  if (
    task &&
    (block.type === 'paragraph' ||
      (block.type === 'list-item' && block.list === 'bullet'))
  ) {
    return policy.task
      ? plain(
          {
            list: 'task',
            depth: block.type === 'list-item' ? block.depth : 0,
            checked: text === '[x]' || text === '[X]',
          },
          'list-item',
        )
      : null;
  }
  if (block.type !== 'paragraph') {
    return null;
  }
  if (text === '#' || text === '##' || text === '###') {
    const level = text.length as 1 | 2 | 3;
    return policy.headingLevels.includes(level)
      ? plain({ level }, 'heading')
      : null;
  }
  if (text === '>') {
    return policy.quote ? plain({}, 'quote') : null;
  }
  if (text === '-' || text === '*' || text === '+') {
    return policy.bullet
      ? plain({ list: 'bullet', depth: 0 }, 'list-item')
      : null;
  }
  if (
    text.length >= 2 &&
    (text.endsWith('.') || text.endsWith(')')) &&
    isDigits(text.slice(0, -1))
  ) {
    return policy.ordered
      ? plain({ list: 'ordered', depth: 0 }, 'list-item')
      : null;
  }
  return null;
}

/**
 * Enter after `---`, `***` or `___` (a divider) or after an opening fence of three backticks
 * with an optional language (a code block).
 */
export function blockShortcutOnEnter(
  state: AndesRichTextState,
  policy: AndesRichTextPolicy,
): AndesRichTextState | null {
  const found = onlyPrefix(state);
  if (!found || found.block.type !== 'paragraph') {
    return null;
  }
  const { block, index, text } = found;
  if (policy.divider && (text === '---' || text === '***' || text === '___')) {
    const blocks = replaceAt(state.blocks, index, [
      makeBlock('divider', [], { id: block.id }),
      paragraph(),
    ]);
    return { blocks, selection: caret(index + 1, 0), pending: null };
  }
  if (policy.code && text.startsWith('```')) {
    const language = text.slice(3);
    const valid = [...language].every((c) => /[A-Za-z0-9+#._-]/.test(c));
    if (valid) {
      const code = retypeBlock(
        { ...block, runs: [] },
        'code',
        language ? { language } : {},
      );
      return {
        blocks: replaceAt(state.blocks, index, [code]),
        selection: caret(index, 0),
        pending: null,
      };
    }
  }
  return null;
}

// ---------------------------------------------------------------- inline

const DELIMITERS: readonly { text: string; marks: AndesRichTextMark[] }[] = [
  { text: '**', marks: ['bold'] },
  { text: '__', marks: ['bold'] },
  { text: '~~', marks: ['strike'] },
  { text: '*', marks: ['italic'] },
  { text: '_', marks: ['italic'] },
  { text: '`', marks: ['code'] },
];

function isSpace(char: string | undefined): boolean {
  return char === undefined || /\s/.test(char);
}

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && /[\p{L}\p{N}]/u.test(char);
}

/**
 * After a closing `**`, `__`, `~~`, `*`, `_` or backtick: turns `**text**` into bold text (and
 * the others into italic, strike and code), or `[label](url)` into a link, removing the
 * delimiters. Typing carries on without the mark.
 */
export function inlineShortcut(
  state: AndesRichTextState,
  policy: AndesRichTextPolicy,
): AndesRichTextState | null {
  if (!isCollapsed(state.selection)) {
    return null;
  }
  const { index, offset } = state.selection.focus;
  const block = present(state.blocks[index]);
  if (block.type === 'divider' || block.type === 'code') {
    return null;
  }
  const text = blockText(block);
  const last = text[offset - 1];

  if (last === ')' && policy.links) {
    return linkShortcut(state, index, offset, text);
  }

  for (const delimiter of DELIMITERS) {
    const { text: marker, marks } = delimiter;
    if (!marks.every((m) => policy.marks.includes(m))) {
      continue;
    }
    const size = marker.length;
    if (text.slice(offset - size, offset) !== marker) {
      continue;
    }
    // A single marker must not be half of a double one.
    if (size === 1 && text[offset - 2] === marker) {
      continue;
    }
    const closeAt = offset - size;
    if (isSpace(text[closeAt - 1])) {
      continue;
    }
    let open = text.lastIndexOf(marker, closeAt - 1);
    while (open !== -1) {
      const inner = text.slice(open + size, closeAt);
      const clean =
        inner !== '' &&
        !isSpace(inner[0]) &&
        !(
          size === 1 &&
          (text[open - 1] === marker || text[open + 1] === marker)
        ) &&
        !(marker.startsWith('_') && isWordChar(text[open - 1])) &&
        !sliceRuns(block.runs, open, open + 1)[0]?.marks.includes('code');
      if (clean) {
        break;
      }
      open = open > 0 ? text.lastIndexOf(marker, open - 1) : -1;
    }
    if (open === -1) {
      continue;
    }
    let runs = spliceRuns(block.runs, closeAt, offset, []);
    runs = spliceRuns(runs, open, open + size, []);
    const innerEnd = closeAt - size;
    runs = mapRuns(runs, open, innerEnd, (run) => ({
      ...run,
      marks: normalizeMarks([...run.marks, ...marks]),
    }));
    const blocks = [...state.blocks];
    blocks[index] = { ...block, runs };
    const after = marksAt(runs, innerEnd).filter((m) => !marks.includes(m));
    return {
      blocks,
      selection: caret(index, innerEnd),
      pending: after,
    };
  }
  return null;
}

function linkShortcut(
  state: AndesRichTextState,
  index: number,
  offset: number,
  text: string,
): AndesRichTextState | null {
  const block = present(state.blocks[index]);
  const middle = text.lastIndexOf('](', offset - 1);
  if (middle === -1) {
    return null;
  }
  const open = text.lastIndexOf('[', middle);
  if (open === -1) {
    return null;
  }
  const label = text.slice(open + 1, middle);
  const href = andesRichTextSanitizeUrl(text.slice(middle + 2, offset - 1));
  if (label === '' || href === null) {
    return null;
  }
  const runs = spliceRuns(block.runs, open, offset, [
    makeRun(label, marksAt(block.runs, open + 1), href),
  ]);
  const blocks = [...state.blocks];
  blocks[index] = { ...block, runs };
  return {
    blocks,
    selection: caret(index, open + label.length),
    pending: marksAt(runs, open),
  };
}

const TRAILING_PUNCTUATION = '.,;:!?)]}\'"';

/**
 * Space or Enter after a typed address: `https://example.com`, `www.example.com` or
 * `me@example.com` becomes a link.
 */
export function autoLinkWord(
  state: AndesRichTextState,
  policy: AndesRichTextPolicy,
): AndesRichTextState | null {
  if (!policy.links || !isCollapsed(state.selection)) {
    return null;
  }
  const { index, offset } = state.selection.focus;
  const block = present(state.blocks[index]);
  if (block.type === 'divider' || block.type === 'code') {
    return null;
  }
  const text = blockText(block);
  let start = offset;
  while (start > 0 && !/\s/.test(text[start - 1] ?? '')) {
    start -= 1;
  }
  let end = offset;
  while (end > start && TRAILING_PUNCTUATION.includes(text[end - 1] ?? '')) {
    end -= 1;
  }
  const word = text.slice(start, end);
  let target: string | null = null;
  const lower = word.toLowerCase();
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    target = word.length > 10 ? word : null;
  } else if (lower.startsWith('www.') && word.length > 6) {
    target = `https://${word}`;
  } else if (
    word.includes('@') &&
    word.indexOf('@') > 0 &&
    word.indexOf('@') === word.lastIndexOf('@') &&
    word.slice(word.indexOf('@') + 1).includes('.') &&
    !word.endsWith('.')
  ) {
    target = `mailto:${word}`;
  }
  const href = andesRichTextSanitizeUrl(target);
  if (href === null) {
    return null;
  }
  if (sliceRuns(block.runs, start, end).some((run) => run.href !== undefined)) {
    return null;
  }
  const runs = mapRuns(block.runs, start, end, (run) => ({ ...run, href }));
  const blocks = [...state.blocks];
  blocks[index] = { ...block, runs };
  return { blocks, selection: state.selection, pending: state.pending };
}
