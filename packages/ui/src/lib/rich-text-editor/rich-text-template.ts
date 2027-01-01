/**
 * Template language helpers for the editor: reading and writing `{{ ... }}` tokens, the variable
 * catalogue a host passes in (`AndesTemplateVariable`), the formatters a chip can carry, and the
 * checks that find unknown variables, unknown formatters and unbalanced logic blocks.
 *
 * The syntax is the one the template engine renders:
 *
 * - a value: `{{ user.name }}`, `{{ items[0].price }}`;
 * - formatters after `|`, with arguments after `:`: `{{ order.total | currency:'USD' }}`;
 * - a fallback after `??` (or the `default` formatter): `{{ user.name ?? 'there' }}`;
 * - a condition: `{{#if user.vip}} ... {{else}} ... {{/if}}`;
 * - a loop: `{{#each items as item}} ... {{/each}}`, with `item`, `@index`, `@first`, `@last`.
 *
 * Nothing here builds a regular expression from input: tokens are found with `indexOf` and paths
 * are checked character by character.
 */
import {
  AndesRichTextBlock,
  AndesRichTextTemplateKind,
  AndesRichTextTemplateMarker,
  AndesRichTextVariableAtom,
} from './rich-text-model';
import { present } from './present';

export type AndesTemplateVariableType =
  | 'text'
  | 'number'
  | 'currency'
  | 'date'
  | 'boolean'
  | 'list'
  | 'image'
  | 'url'
  | 'email'
  | 'object';

/**
 * One entry of the variable catalogue. An entry with `children` and no `path` is a group (a
 * heading in the picker); a `list` entry's `children` are the fields of one item, with paths
 * relative to the item (`name`, not `items.name`).
 */
export interface AndesTemplateVariable {
  readonly label: string;
  readonly path?: string | undefined;
  readonly type?: AndesTemplateVariableType | undefined;
  /** A value to show in the editor and in previews when no `previewData` has one. */
  readonly sample?: unknown | undefined;
  readonly description?: string | undefined;
  /** The merged document is incomplete without it (a chip without a fallback is flagged). */
  readonly required?: boolean | undefined;
  readonly children?: readonly AndesTemplateVariable[] | undefined;
}

/** A catalogue entry with its full path and the group it sits in, for lists and lookups. */
export interface AndesTemplateVariableEntry {
  readonly path: string;
  readonly label: string;
  readonly type: AndesTemplateVariableType;
  readonly group: string;
  readonly sample?: unknown | undefined;
  readonly description?: string | undefined;
  readonly required: boolean;
  /** For a list: its item fields, relative to the item. */
  readonly fields: readonly AndesTemplateVariable[];
}

export type AndesTemplateIssueKind =
  | 'unknown-variable'
  | 'invalid-variable'
  | 'unknown-formatter'
  | 'missing-fallback'
  | 'unclosed-block'
  | 'unexpected-block'
  | 'empty-expression'
  | 'not-a-list'
  | 'missing-alt';

export interface AndesTemplateIssue {
  readonly kind: AndesTemplateIssueKind;
  /** The block it is in. */
  readonly blockId: string;
  /** The variable path or expression concerned. */
  readonly path?: string | undefined;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

/** A formatter the chip editor offers, with the variable types it suits. */
export interface AndesTemplateFormatter {
  readonly name: string;
  readonly label: string;
  /** The argument written after `:` when the formatter is picked (`'USD'`, `'long'`). */
  readonly argument?: string | undefined;
  /** The types it is offered for; every type when left out. */
  readonly types?: readonly AndesTemplateVariableType[] | undefined;
}

export const ANDES_TEMPLATE_FORMATTERS: readonly AndesTemplateFormatter[] = [
  { name: 'upper', label: 'UPPERCASE', types: ['text', 'email'] },
  { name: 'lower', label: 'lowercase', types: ['text', 'email'] },
  { name: 'capitalize', label: 'Capitalize', types: ['text'] },
  { name: 'truncate', label: 'Shorten', argument: '40', types: ['text'] },
  { name: 'date', label: 'Date', argument: "'medium'", types: ['date'] },
  { name: 'time', label: 'Time', argument: "'short'", types: ['date'] },
  { name: 'datetime', label: 'Date and time', types: ['date'] },
  {
    name: 'number',
    label: 'Number',
    argument: '2',
    types: ['number', 'currency'],
  },
  {
    name: 'currency',
    label: 'Currency',
    argument: "'USD'",
    types: ['number', 'currency'],
  },
  { name: 'percent', label: 'Percent', types: ['number'] },
  { name: 'yesno', label: 'Yes / No', types: ['boolean'] },
  { name: 'join', label: 'Join list', argument: "', '", types: ['list'] },
  { name: 'length', label: 'Count', types: ['list'] },
];

// ---------------------------------------------------------------- tokens

function isIdentStart(char: string): boolean {
  return (
    (char >= 'a' && char <= 'z') ||
    (char >= 'A' && char <= 'Z') ||
    char === '_' ||
    char === '$' ||
    char === '@'
  );
}

function isIdentPart(char: string): boolean {
  return isIdentStart(char) || (char >= '0' && char <= '9');
}

/** Whether `path` is a dot path with optional numeric indexes (`a.b[0].c`, `@index`). */
export function andesTemplateIsPath(path: string): boolean {
  if (path === '' || path.length > 200) {
    return false;
  }
  let i = 0;
  let expectName = true;
  while (i < path.length) {
    const char = path[i];
    if (expectName) {
      if (!isIdentStart(present(char)) || (char === '@' && i > 0)) {
        return false;
      }
      i += 1;
      while (i < path.length && isIdentPart(path[i] ?? '') && path[i] !== '@') {
        i += 1;
      }
      expectName = false;
      continue;
    }
    if (char === '.') {
      expectName = true;
      i += 1;
      continue;
    }
    if (char === '[') {
      const close = path.indexOf(']', i);
      if (close === -1 || close === i + 1) {
        return false;
      }
      for (let j = i + 1; j < close; j++) {
        if ((path[j] ?? '') < '0' || (path[j] ?? '') > '9') {
          return false;
        }
      }
      i = close + 1;
      continue;
    }
    return false;
  }
  return !expectName;
}

/** Splits on `separator` outside quotes. */
function splitOutsideQuotes(text: string, separator: string): string[] {
  const parts: string[] = [];
  let quote = '';
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      current += char;
      if (char === '\\' && i + 1 < text.length) {
        current += text[i + 1];
        i += 1;
      } else if (char === quote) {
        quote = '';
      }
      continue;
    }
    if (char === "'" || char === '"') {
      quote = char;
      current += char;
      continue;
    }
    if (text.startsWith(separator, i)) {
      parts.push(current);
      current = '';
      i += separator.length - 1;
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
}

/** The value of a quoted literal (`'x'` or `"x"`), or the text itself when it is not quoted. */
export function andesTemplateUnquote(text: string): string {
  const value = text.trim();
  const first = value[0];
  if (
    (first === "'" || first === '"') &&
    value.endsWith(first) &&
    value.length >= 2
  ) {
    let out = '';
    for (let i = 1; i < value.length - 1; i++) {
      if (value[i] === '\\' && i + 1 < value.length - 1) {
        out += value[i + 1];
        i += 1;
      } else {
        out += value[i];
      }
    }
    return out;
  }
  return value;
}

/**
 * Reads the inside of a value token (`user.name | upper ?? 'x'`) into a variable, or `null` when
 * it is not one (a block token, an empty token, a path with odd characters).
 */
export function andesTemplateParseVariable(
  inner: string,
): AndesRichTextVariableAtom | null {
  const text = inner.trim();
  if (text === '' || '#/^!>'.includes(text[0] ?? '') || text === 'else') {
    return null;
  }
  const [expression, ...rest] = splitOutsideQuotes(text, '??');
  const fallbackText = rest.join('??').trim();
  const [pathPart, ...filterParts] = splitOutsideQuotes(
    present(expression),
    '|',
  );
  const path = present(pathPart).trim();
  if (!andesTemplateIsPath(path)) {
    return null;
  }
  let fallback =
    fallbackText === '' ? undefined : andesTemplateUnquote(fallbackText);
  const filters: string[] = [];
  for (const part of filterParts) {
    const filter = part.trim();
    if (filter === '') {
      return null;
    }
    const name = (filter.split(':')[0] ?? '').trim();
    if (name === 'default' && fallback === undefined) {
      fallback = andesTemplateUnquote(filter.slice(filter.indexOf(':') + 1));
      continue;
    }
    filters.push(filter);
  }
  return {
    kind: 'variable',
    path,
    ...(filters.length > 0 ? { filters: filters.join(' | ') } : {}),
    ...(fallback !== undefined && fallback !== '' ? { fallback } : {}),
  };
}

/** A logic token (`#if x`, `else`, `/if`, `#each items as item`, `/each`) as a marker. */
export function andesTemplateParseBlock(
  inner: string,
): AndesRichTextTemplateMarker | null {
  const text = inner.trim();
  if (text === 'else') {
    return { kind: 'else' };
  }
  if (text === '/if' || text === '/each') {
    return { kind: 'end' };
  }
  if (text.startsWith('#if ') || text.startsWith('#if(')) {
    const expr = text.slice(3).trim();
    return expr === '' ? null : { kind: 'if', expr };
  }
  if (text.startsWith('#each ')) {
    const expr = text.slice(5).trim();
    return expr === '' ? null : { kind: 'each', expr };
  }
  return null;
}

export interface AndesTemplateToken {
  /** Offsets of `{{` and just after `}}` in the text. */
  readonly start: number;
  readonly end: number;
  /** What is between the braces. */
  readonly inner: string;
}

/** Every `{{ ... }}` in a text, left to right (a `{{` without its `}}` is left as text). */
export function andesTemplateTokens(text: string): AndesTemplateToken[] {
  const tokens: AndesTemplateToken[] = [];
  let from = 0;
  while (from < text.length) {
    const start = text.indexOf('{{', from);
    if (start === -1) {
      break;
    }
    const close = text.indexOf('}}', start + 2);
    if (close === -1) {
      break;
    }
    const nested = text.indexOf('{{', start + 2);
    if (nested !== -1 && nested < close) {
      from = nested;
      continue;
    }
    tokens.push({ start, end: close + 2, inner: text.slice(start + 2, close) });
    from = close + 2;
  }
  return tokens;
}

/** A marker as its token; `end` needs the kind it closes. */
export function andesTemplateMarkerToken(
  marker: AndesRichTextTemplateMarker,
  closes: 'if' | 'each' = 'if',
): string {
  switch (marker.kind) {
    case 'if':
      return `{{#if ${marker.expr ?? ''}}}`;
    case 'each':
      return `{{#each ${marker.expr ?? ''}}}`;
    case 'else':
      return '{{else}}';
    case 'end':
      return closes === 'each' ? '{{/each}}' : '{{/if}}';
  }
}

/**
 * For each marker block, the kind of block an `end` closes (`if` or `each`), from the nesting
 * of the markers before it. Unbalanced ends close an `if`.
 */
export function andesTemplateClosers(
  blocks: readonly AndesRichTextBlock[],
): Map<string, 'if' | 'each'> {
  const out = new Map<string, 'if' | 'each'>();
  const stack: ('if' | 'each')[] = [];
  for (const block of blocks) {
    const kind: AndesRichTextTemplateKind | undefined = block.template?.kind;
    if (kind === 'if' || kind === 'each') {
      stack.push(kind);
    } else if (kind === 'end') {
      out.set(block.id, stack.pop() ?? 'if');
    }
  }
  return out;
}

/** `items as item` into its list path and alias (`item` when no alias is written). */
export function andesTemplateEachParts(expr: string): {
  list: string;
  alias: string;
} {
  const parts = expr.trim().split(/\s+as\s+/);
  const list = (parts[0] ?? '').trim();
  const alias = (parts[1] ?? '').trim() || 'this';
  return { list, alias };
}

// ---------------------------------------------------------------- the catalogue

/** The catalogue as a flat list with full paths (groups give their label to `group`). */
export function andesTemplateFlatten(
  tree: readonly AndesTemplateVariable[],
): AndesTemplateVariableEntry[] {
  const out: AndesTemplateVariableEntry[] = [];
  const walk = (
    items: readonly AndesTemplateVariable[],
    group: string,
    prefix: string,
  ) => {
    for (const item of items) {
      if (!item.path) {
        walk(item.children ?? [], item.label, prefix);
        continue;
      }
      const path = prefix ? `${prefix}.${item.path}` : item.path;
      const type = item.type ?? (item.children ? 'object' : 'text');
      out.push({
        path,
        label: item.label,
        type,
        group,
        sample: item.sample,
        description: item.description,
        required: !!item.required,
        fields: type === 'list' ? (item.children ?? []) : [],
      });
      if (item.children && type !== 'list') {
        walk(item.children, group, path);
      }
    }
  };
  walk(tree, '', '');
  return out;
}

/** The value at a path in some data (`a.b[0].c`), or `undefined`. */
export function andesTemplateResolve(data: unknown, path: string): unknown {
  let current: unknown = data;
  let i = 0;
  let name = '';
  const step = (key: string | number) => {
    if (current === null || current === undefined) {
      current = undefined;
      return;
    }
    if (typeof current !== 'object' && typeof current !== 'string') {
      current = undefined;
      return;
    }
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      current = undefined;
      return;
    }
    current = Object.prototype.hasOwnProperty.call(current, key)
      ? (current as Record<string | number, unknown>)[key]
      : key === 'length' && Array.isArray(current)
        ? current.length
        : undefined;
  };
  while (i < path.length) {
    const char = path[i];
    if (char === '.') {
      if (name) step(name);
      name = '';
      i += 1;
      continue;
    }
    if (char === '[') {
      if (name) step(name);
      name = '';
      const close = path.indexOf(']', i);
      step(Number(path.slice(i + 1, close)));
      i = close + 1;
      continue;
    }
    name += char;
    i += 1;
  }
  if (name) step(name);
  return current;
}

/** A catalogue path with one of these would reach the objects every other object inherits from. */
const UNSAFE_KEYS: readonly string[] = [
  '__proto__',
  'prototype',
  'constructor',
];

/** Writes a value at a path of own properties, making the objects on the way. */
function assignSample(
  node: Record<string, unknown>,
  [key = '', ...rest]: readonly string[],
  value: unknown,
): void {
  if (UNSAFE_KEYS.includes(key)) return;
  const own = Object.hasOwn(node, key) ? node[key] : undefined;
  if (rest.length === 0) {
    if (!Object.hasOwn(node, key) || value !== undefined) node[key] = value;
    return;
  }
  const next =
    typeof own === 'object' && own !== null
      ? (own as Record<string, unknown>)
      : {};
  node[key] = next;
  assignSample(next, rest, value);
}

/** Sample data built from the catalogue's `sample` values (a list sample is its items). */
export function andesTemplateSampleData(
  tree: readonly AndesTemplateVariable[],
): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const entry of andesTemplateFlatten(tree)) {
    if (entry.sample !== undefined) {
      assignSample(root, entry.path.split('.'), entry.sample);
    } else if (entry.type === 'list') {
      assignSample(root, entry.path.split('.'), []);
    }
  }
  return root;
}

// ---------------------------------------------------------------- checks

export interface AndesTemplateUsage {
  /** Every variable path used, once, in order of first use (loop aliases resolved). */
  readonly variables: readonly string[];
  readonly issues: readonly AndesTemplateIssue[];
}

export interface AndesTemplateCheckLabels {
  readonly unknownVariable: string;
  readonly invalidVariable: string;
  readonly unknownFormatter: string;
  readonly missingFallback: string;
  readonly unclosedBlock: string;
  readonly unexpectedBlock: string;
  readonly emptyExpression: string;
  readonly notAList: string;
  readonly missingAlt: string;
}

export const ANDES_TEMPLATE_CHECK_LABELS: AndesTemplateCheckLabels = {
  unknownVariable: 'Unknown variable {path}',
  invalidVariable: 'Not a valid variable: {path}',
  unknownFormatter: 'Unknown formatter in {path}',
  missingFallback: '{path} is required and has no fallback',
  unclosedBlock: 'A logic block is not closed',
  unexpectedBlock: 'An end or else has no block to belong to',
  emptyExpression: 'A logic block has no condition',
  notAList: '{path} is not a list',
  missingAlt: 'An image has no alternative text',
};

interface Scope {
  readonly alias: string;
  readonly list: string;
  readonly fields: readonly AndesTemplateVariable[];
}

/**
 * The variables a document uses and what is wrong with them: paths the catalogue does not have
 * (only checked when a catalogue is given), formatters the editor does not know (only when a
 * formatter list is given), required variables without a fallback, unbalanced or empty logic
 * blocks, loops over something that is not a list, and images without alternative text.
 */
export function andesTemplateCheck(
  blocks: readonly AndesRichTextBlock[],
  catalogue: readonly AndesTemplateVariable[] | null,
  formatters:
    readonly AndesTemplateFormatter[] | null = ANDES_TEMPLATE_FORMATTERS,
  labels: AndesTemplateCheckLabels = ANDES_TEMPLATE_CHECK_LABELS,
): AndesTemplateUsage {
  const entries = catalogue ? andesTemplateFlatten(catalogue) : [];
  const byPath = new Map(entries.map((entry) => [entry.path, entry]));
  const used: string[] = [];
  const issues: AndesTemplateIssue[] = [];
  const scopes: Scope[] = [];
  const stack: { kind: 'if' | 'each'; blockId: string }[] = [];
  const known = new Set(
    (formatters ?? []).map((f) => f.name).concat('default'),
  );
  const say = (text: string, path = '') => text.split('{path}').join(path);

  const use = (path: string) => {
    if (!used.includes(path)) used.push(path);
  };

  /** Checks one path; returns its catalogue entry (or a loop field) when found. */
  const resolve = (
    path: string,
    blockId: string,
  ): AndesTemplateVariableEntry | AndesTemplateVariable | null => {
    if (!andesTemplateIsPath(path)) {
      issues.push({
        kind: 'invalid-variable',
        blockId,
        path,
        message: say(labels.invalidVariable, path),
        severity: 'error',
      });
      return null;
    }
    if (path.startsWith('@') || path === 'this') {
      return null;
    }
    if (path.startsWith('system.') || path.startsWith('brand.')) {
      // Filled by the renderer (the date, the page, the brand): never missing, never unknown.
      use(path);
      return null;
    }
    const head = path.split(/[.[]/)[0] ?? '';
    const scope = [...scopes].reverse().find((s) => s.alias === head);
    if (scope) {
      const rest = path.slice(head.length + 1);
      use(rest ? `${scope.list}[].${rest}` : `${scope.list}[]`);
      if (!catalogue || rest === '' || scope.fields.length === 0) {
        return null;
      }
      const field = scope.fields.find((f) => f.path === rest.split(/[.[]/)[0]);
      if (!field) {
        issues.push({
          kind: 'unknown-variable',
          blockId,
          path,
          message: say(labels.unknownVariable, path),
          severity: 'error',
        });
      }
      return field ?? null;
    }
    use(path);
    if (!catalogue) {
      return null;
    }
    const entry =
      byPath.get(path) ?? byPath.get(path.replace(/\[\d+\]/g, '')) ?? null;
    if (!entry) {
      issues.push({
        kind: 'unknown-variable',
        blockId,
        path,
        message: say(labels.unknownVariable, path),
        severity: 'error',
      });
    }
    return entry;
  };

  const conditionPaths = (expr: string): string[] => {
    const out: string[] = [];
    for (const part of expr.split(
      /\s*(?:&&|\|\||==|!=|>=|<=|>|<|\bnot\b|\band\b|\bor\b)\s*/,
    )) {
      const word = part
        .trim()
        .replace(/^!+/, '')
        .replace(/^\(+|\)+$/g, '');
      if (
        word === '' ||
        word === 'true' ||
        word === 'false' ||
        word === 'null' ||
        /^-?\d/.test(word) ||
        word.startsWith("'") ||
        word.startsWith('"')
      ) {
        continue;
      }
      out.push(word);
    }
    return out;
  };

  for (const block of blocks) {
    if (
      block.type === 'image' &&
      block.image &&
      block.image.alt.trim() === ''
    ) {
      issues.push({
        kind: 'missing-alt',
        blockId: block.id,
        message: labels.missingAlt,
        severity: 'warning',
      });
    }
    const marker = block.template;
    if (marker) {
      if (marker.kind === 'if' || marker.kind === 'each') {
        const expr = (marker.expr ?? '').trim();
        if (expr === '') {
          issues.push({
            kind: 'empty-expression',
            blockId: block.id,
            message: labels.emptyExpression,
            severity: 'error',
          });
        } else if (marker.kind === 'if') {
          conditionPaths(expr).forEach((path) => resolve(path, block.id));
        } else {
          const { list, alias } = andesTemplateEachParts(expr);
          const entry = resolve(list, block.id);
          if (entry && 'type' in entry && entry.type && entry.type !== 'list') {
            issues.push({
              kind: 'not-a-list',
              blockId: block.id,
              path: list,
              message: say(labels.notAList, list),
              severity: 'error',
            });
          }
          scopes.push({
            alias,
            list,
            fields: entry && 'fields' in entry ? entry.fields : [],
          });
        }
        stack.push({ kind: marker.kind, blockId: block.id });
      } else if (marker.kind === 'end') {
        const open = stack.pop();
        if (!open) {
          issues.push({
            kind: 'unexpected-block',
            blockId: block.id,
            message: labels.unexpectedBlock,
            severity: 'error',
          });
        } else if (open.kind === 'each') {
          scopes.pop();
        }
      } else if (marker.kind === 'else' && stack.length === 0) {
        issues.push({
          kind: 'unexpected-block',
          blockId: block.id,
          message: labels.unexpectedBlock,
          severity: 'error',
        });
      }
      continue;
    }
    // A repeated table row opens and closes its loop around the row.
    const rowEach = block.cell?.each;
    if (rowEach) {
      const { list, alias } = andesTemplateEachParts(rowEach);
      const entry = block.cell?.col === 0 ? resolve(list, block.id) : null;
      const fields =
        entry && 'fields' in entry
          ? entry.fields
          : (byPath.get(list)?.fields ?? []);
      scopes.push({ alias, list, fields });
    }
    for (const run of block.runs) {
      if (!run.atom) continue;
      const entry = resolve(run.atom.path, block.id);
      if (formatters && run.atom.filters) {
        for (const filter of splitOutsideQuotes(run.atom.filters, '|')) {
          const name = (filter.split(':')[0] ?? '').trim();
          if (!known.has(name)) {
            issues.push({
              kind: 'unknown-formatter',
              blockId: block.id,
              path: run.atom.path,
              message: say(labels.unknownFormatter, run.atom.path),
              severity: 'warning',
            });
          }
        }
      }
      if (
        entry &&
        'required' in entry &&
        entry.required &&
        (run.atom.fallback ?? '') === ''
      ) {
        issues.push({
          kind: 'missing-fallback',
          blockId: block.id,
          path: run.atom.path,
          message: say(labels.missingFallback, run.atom.path),
          severity: 'warning',
        });
      }
    }
    for (const path of attributeTokenPaths(block)) {
      resolve(path, block.id);
    }
    if (rowEach) {
      scopes.pop();
    }
  }
  for (const open of stack) {
    issues.push({
      kind: 'unclosed-block',
      blockId: open.blockId,
      message: labels.unclosedBlock,
      severity: 'error',
    });
  }
  return { variables: used, issues };
}

/** Variables written in a block's attributes: an image source, a link or a button. */
function attributeTokenPaths(block: AndesRichTextBlock): string[] {
  const texts: string[] = [];
  if (block.image) {
    texts.push(block.image.src, block.image.href ?? '', block.image.alt);
  }
  if (block.button) {
    texts.push(block.button.href, block.button.label);
  }
  for (const run of block.runs) {
    if (run.href) texts.push(run.href);
  }
  const out: string[] = [];
  for (const text of texts) {
    for (const token of andesTemplateTokens(text)) {
      const variable = andesTemplateParseVariable(token.inner);
      if (variable) out.push(variable.path);
    }
  }
  return out;
}

/** A path shortened from the middle for a chip (`…order.total`), at most `max` characters. */
export function andesTemplateShortPath(path: string, max = 24): string {
  if (path.length <= max) {
    return path;
  }
  const parts = path.split('.');
  let out = parts[parts.length - 1];
  for (let i = parts.length - 2; i >= 0; i--) {
    const next = `${parts[i]}.${out}`;
    if (next.length + 1 > max) break;
    out = next;
  }
  return `…${present(out).slice(-(max - 1))}`;
}

/** The values every render has (from the renderer, not the data), as a picker group. */
export const ANDES_TEMPLATE_SYSTEM_VARIABLES: AndesTemplateVariable = {
  label: 'System',
  children: [
    { path: 'system.today', label: 'Today', type: 'date' },
    { path: 'system.year', label: 'Current year', type: 'number' },
    { path: 'system.page', label: 'Page number', type: 'number', sample: 1 },
    {
      path: 'system.pages',
      label: 'Number of pages',
      type: 'number',
      sample: 1,
    },
    { path: 'system.recipientEmail', label: 'Recipient email', type: 'email' },
    {
      path: 'system.viewInBrowserUrl',
      label: 'View in browser link',
      type: 'url',
    },
    { path: 'system.unsubscribeUrl', label: 'Unsubscribe link', type: 'url' },
    { path: 'system.preferencesUrl', label: 'Preferences link', type: 'url' },
  ],
};
