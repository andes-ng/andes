import type {
  AndesTemplateAst,
  AndesTemplateExpression,
  AndesTemplateSourceIssue,
  AndesTemplateSourceIssueSeverity,
  AndesTemplateLocation,
  AndesTemplateNode,
  AndesTemplatePathExpression,
  AndesTemplatePosition,
} from './template-ast';
import {
  AndesTemplateHtmlTracker,
  ANDES_TEMPLATE_URL_ATTRIBUTES,
} from './template-escape';
import {
  ANDES_TEMPLATE_BUILTIN_FORMATTERS,
  andesTemplateFormatterDefinition,
  type AndesTemplateFormatterRegistry,
} from './template-formatters';
import { andesParseTemplate } from './template-parser';
import { andesPrintTemplateExpression } from './template-printer';
import type {
  AndesTemplateSchema,
  AndesTemplateVariableSchema,
  AndesTemplateSchemaType,
} from './template-schema';
import {
  ANDES_BRAND_VARIABLES_SCHEMA,
  andesResolveBrand,
  ANDES_SYSTEM_VARIABLES_SCHEMA,
  andesSystemVariables,
  ANDES_TEMPLATE_RESERVED_NAMESPACES,
  type AndesBrand,
} from './template-store';
import { present } from './present';

/*
 * What a template uses: the variables (with loop scopes mapped back to their lists), whether each
 * is required, and its likely type; validation of a template against a typed schema; and sample
 * data for previews.
 */

export type AndesTemplateVariableUsageKind =
  'output' | 'raw' | 'condition' | 'iterable' | 'with' | 'argument' | 'partial';

/** One place a variable is used. */
export interface AndesTemplateVariableUsage {
  /** The data path, loop variables mapped back: `item.price` inside `{{#each items as item}}` is `items[].price`. */
  path: string;
  /** The path split in steps: `['items', '[]', 'price']`. */
  segments: string[];
  /** As written in the tag. */
  written: string;
  kind: AndesTemplateVariableUsageKind;
  /** Written with no fallback (`??`, `default`), no `?.` and no `{{#if}}` guarding it. */
  required: boolean;
  /** The type the use implies (`currency` means a number, `#each` a list), or `null`. */
  type: AndesTemplateSchemaType | null;
  /** The formatters applied to it, in order. */
  formatters: string[];
  loc: AndesTemplateLocation;
}

/** A variable a template uses, all its uses merged. */
export interface AndesTemplateExtractedVariable {
  path: string;
  segments: string[];
  /** The first step: the name the data must provide. */
  root: string;
  required: boolean;
  type: AndesTemplateSchemaType | null;
  kinds: AndesTemplateVariableUsageKind[];
  formatters: string[];
  /** Used inside a loop (the path goes through `[]`). */
  inLoop: boolean;
  occurrences: AndesTemplateLocation[];
}

interface Scope {
  alias: string | null;
  index: string | null;
  base: string[] | null;
  bare: boolean;
}

const STRONG = new Set<AndesTemplateVariableUsageKind>(['iterable', 'with']);

/** `['items', '[]', 'price']` as `items[].price`. */
export function andesTemplatePathFromSegments(
  segments: readonly string[],
): string {
  let out = '';
  for (const segment of segments) {
    out += segment === '[]' ? '[]' : out ? `.${segment}` : segment;
  }
  return out;
}

function pathsIn(
  expression: AndesTemplateExpression,
  out: AndesTemplatePathExpression[] = [],
): AndesTemplatePathExpression[] {
  switch (expression.type) {
    case 'path':
      out.push(expression);
      break;
    case 'not':
      pathsIn(expression.argument, out);
      break;
    case 'binary':
      pathsIn(expression.left, out);
      pathsIn(expression.right, out);
      break;
    case 'pipe':
      pathsIn(expression.input, out);
      expression.args.forEach((arg) => pathsIn(arg, out));
      break;
  }
  return out;
}

function pipesIn(
  expression: AndesTemplateExpression,
  out: Extract<AndesTemplateExpression, { type: 'pipe' }>[] = [],
): Extract<AndesTemplateExpression, { type: 'pipe' }>[] {
  switch (expression.type) {
    case 'not':
      pipesIn(expression.argument, out);
      break;
    case 'binary':
      pipesIn(expression.left, out);
      pipesIn(expression.right, out);
      break;
    case 'pipe':
      out.push(expression);
      pipesIn(expression.input, out);
      expression.args.forEach((arg) => pipesIn(arg, out));
      break;
  }
  return out;
}

const TYPE_FROM_LITERAL = (value: unknown): AndesTemplateSchemaType | null =>
  typeof value === 'number'
    ? 'number'
    : typeof value === 'boolean'
      ? 'boolean'
      : typeof value === 'string'
        ? 'text'
        : null;

interface WalkOptions {
  formatters?: AndesTemplateFormatterRegistry | undefined;
}

interface Walked {
  usages: AndesTemplateVariableUsage[];
  ast: AndesTemplateAst;
}

class UsageWalker {
  readonly usages: AndesTemplateVariableUsage[] = [];
  private readonly scopes: Scope[] = [];
  private readonly guards: Set<string>[] = [];
  private readonly tracker = new AndesTemplateHtmlTracker();
  private readonly formatters: AndesTemplateFormatterRegistry;

  constructor(options: WalkOptions) {
    this.formatters = {
      ...ANDES_TEMPLATE_BUILTIN_FORMATTERS,
      ...options.formatters,
    };
  }

  resolve(path: AndesTemplatePathExpression): string[] | null {
    const steps = path.segments.map((s) =>
      typeof s.key === 'number' ? '[]' : s.key,
    );
    const { root } = path;
    if (root === '@root') {
      return steps.length ? steps : null;
    }
    if (root.startsWith('@')) {
      return null;
    }
    if (root === 'this') {
      const scope = [...this.scopes].reverse().find((s) => s.base);
      const base = scope?.base ?? [];
      const all = [...base, ...steps];
      return all.length ? all : null;
    }
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const scope = present(this.scopes[i]);
      if (scope.alias === root) {
        return scope.base ? [...scope.base, ...steps] : null;
      }
      if (scope.index === root) {
        return null;
      }
      if (scope.bare && scope.base) {
        return [...scope.base, root, ...steps];
      }
    }
    return [root, ...steps];
  }

  guarded(segments: readonly string[]): boolean {
    for (let n = 1; n <= segments.length; n++) {
      const prefix = andesTemplatePathFromSegments(segments.slice(0, n));
      if (this.guards.some((set) => set.has(prefix))) {
        return true;
      }
    }
    return false;
  }

  guardSet(expression: AndesTemplateExpression): Set<string> {
    const set = new Set<string>();
    for (const path of pathsIn(expression)) {
      const segments = this.resolve(path);
      if (segments) {
        set.add(andesTemplatePathFromSegments(segments));
      }
    }
    return set;
  }

  record(
    path: AndesTemplatePathExpression,
    kind: AndesTemplateVariableUsageKind,
    formatters: string[],
    fallback: boolean,
    type: AndesTemplateSchemaType | null,
  ): void {
    const segments = this.resolve(path);
    if (!segments) {
      return;
    }
    const optional = path.segments.some((s) => s.optional);
    const required =
      (kind === 'output' ||
        kind === 'raw' ||
        kind === 'iterable' ||
        kind === 'with') &&
      !fallback &&
      !optional &&
      !this.guarded(segments);
    this.usages.push({
      path: andesTemplatePathFromSegments(segments),
      segments,
      written: andesPrintTemplateExpression(path),
      kind,
      required,
      type,
      formatters,
      loc: path.loc,
    });
  }

  /** Records every path of an expression: the main one with `kind`, the rest as arguments. */
  expression(
    expression: AndesTemplateExpression,
    kind: AndesTemplateVariableUsageKind,
  ): void {
    const chain: Extract<AndesTemplateExpression, { type: 'pipe' }>[] = [];
    let base = expression;
    while (base.type === 'pipe') {
      chain.unshift(base);
      base = base.input;
    }
    const formatters = chain.map((p) => p.formatter);
    const fallback = formatters.includes('default');
    let impliedType: AndesTemplateSchemaType | null = null;
    if (chain.length) {
      const formatter = this.formatters[present(chain[0]).formatter];
      const input = formatter
        ? andesTemplateFormatterDefinition(formatter).input
        : undefined;
      impliedType = input && input.length === 1 ? present(input[0]) : null;
    }
    if (kind === 'iterable') {
      impliedType = 'list';
    } else if (kind === 'with') {
      impliedType = 'object';
    } else if ((kind === 'output' || kind === 'raw') && !impliedType) {
      const context = this.tracker.context;
      if (
        context.kind === 'attr' &&
        context.atStart &&
        ANDES_TEMPLATE_URL_ATTRIBUTES.includes(context.name)
      ) {
        impliedType =
          (context.name === 'src' && context.tag === 'img') ||
          context.name === 'srcset' ||
          context.name === 'background'
            ? 'image'
            : 'url';
      }
    }
    this.base(base, kind, formatters, fallback, impliedType);
    for (const pipe of chain) {
      pipe.args.forEach((arg) => this.expression(arg, 'argument'));
    }
  }

  private base(
    expression: AndesTemplateExpression,
    kind: AndesTemplateVariableUsageKind,
    formatters: string[],
    fallback: boolean,
    type: AndesTemplateSchemaType | null,
  ): void {
    switch (expression.type) {
      case 'path':
        this.record(expression, kind, formatters, fallback, type);
        return;
      case 'binary':
        if (expression.operator === '??') {
          this.base(expression.left, kind, formatters, true, type);
          this.base(expression.right, kind, formatters, fallback, type);
          return;
        }
        if (expression.operator === '&&' || expression.operator === '||') {
          this.base(expression.left, 'condition', [], true, null);
          this.base(
            expression.right,
            kind === 'condition' ? 'condition' : kind,
            formatters,
            true,
            null,
          );
          return;
        }
        {
          // A comparison: a literal on one side tells the type of the other.
          const leftType =
            expression.right.type === 'literal'
              ? TYPE_FROM_LITERAL(expression.right.value)
              : null;
          const rightType =
            expression.left.type === 'literal'
              ? TYPE_FROM_LITERAL(expression.left.value)
              : null;
          this.expression(expression.left, 'condition');
          this.retype(leftType);
          this.expression(expression.right, 'condition');
          this.retype(rightType);
        }
        return;
      case 'not':
        this.expression(expression.argument, 'condition');
        return;
      case 'pipe':
        this.expression(expression, kind);
        return;
      default:
        return;
    }
  }

  private retype(type: AndesTemplateSchemaType | null): void {
    const last = this.usages[this.usages.length - 1];
    if (type && last && last.kind === 'condition' && !last.type) {
      last.type = type;
    }
  }

  nodes(nodes: readonly AndesTemplateNode[]): void {
    nodes.forEach((node) => this.node(node));
  }

  private guardedBody(
    body: readonly AndesTemplateNode[],
    guard: Set<string> | null,
  ): void {
    if (guard) {
      this.guards.push(guard);
    }
    this.nodes(body);
    if (guard) {
      this.guards.pop();
    }
  }

  node(node: AndesTemplateNode): void {
    switch (node.type) {
      case 'text':
        this.tracker.feed(node.value);
        return;
      case 'comment':
        return;
      case 'output':
        this.expression(node.expression, node.raw ? 'raw' : 'output');
        return;
      case 'partial':
        if (node.context) {
          this.expression(node.context, 'partial');
        }
        return;
      case 'if': {
        node.branches.forEach((branch) =>
          this.expression(branch.condition, 'condition'),
        );
        node.branches.forEach((branch) => {
          this.guardedBody(
            branch.body,
            node.unless ? null : this.guardSet(branch.condition),
          );
        });
        if (node.alternate) {
          this.guardedBody(
            node.alternate.body,
            node.unless
              ? this.guardSet(present(node.branches[0]).condition)
              : null,
          );
        }
        return;
      }
      case 'each': {
        this.expression(node.iterable, 'iterable');
        const path = pathsIn(node.iterable)[0];
        const base = path ? this.resolve(path) : null;
        this.scopes.push({
          alias: node.item,
          index: node.index,
          base: base ? [...base, '[]'] : null,
          bare: !node.item,
        });
        this.nodes(node.body);
        this.scopes.pop();
        if (node.alternate) {
          this.nodes(node.alternate.body);
        }
        return;
      }
      case 'with': {
        this.expression(node.value, 'with');
        const path = pathsIn(node.value)[0];
        const base = path ? this.resolve(path) : null;
        this.scopes.push({
          alias: node.alias,
          index: null,
          base,
          bare: !node.alias,
        });
        this.guardedBody(
          node.body,
          base ? new Set([andesTemplatePathFromSegments(base)]) : null,
        );
        this.scopes.pop();
        if (node.alternate) {
          this.nodes(node.alternate.body);
        }
        return;
      }
    }
  }
}

function walk(
  template: string | AndesTemplateAst,
  options: WalkOptions,
): Walked {
  const ast =
    typeof template === 'string'
      ? andesParseTemplate(template, { tolerant: true })
      : template;
  const walker = new UsageWalker(options);
  walker.nodes(ast.body);
  return { usages: walker.usages, ast };
}

/** Every use of a variable, in source order. */
export function andesExtractVariableUsages(
  template: string | AndesTemplateAst,
  options: WalkOptions = {},
): AndesTemplateVariableUsage[] {
  return walk(template, options).usages;
}

const TYPE_RANK: Record<AndesTemplateSchemaType, number> = {
  list: 8,
  object: 7,
  date: 6,
  number: 5,
  image: 4,
  url: 3,
  boolean: 2,
  text: 1,
};

export interface AndesTemplateExtractOptions extends WalkOptions {
  /** Leave out `brand.*` and `system.*`. Default true. */
  skipReserved?: boolean | undefined;
}

/**
 * The variables a template uses, one entry per path, sorted by path: whether it is required, the
 * type its uses imply, the formatters applied, and where it appears. A template that does not
 * parse is read as far as it can be.
 */
export function andesExtractVariables(
  template: string | AndesTemplateAst,
  options: AndesTemplateExtractOptions = {},
): AndesTemplateExtractedVariable[] {
  const byPath = new Map<string, AndesTemplateExtractedVariable>();
  for (const usage of andesExtractVariableUsages(template, options)) {
    if (
      options.skipReserved !== false &&
      ANDES_TEMPLATE_RESERVED_NAMESPACES.includes(usage.segments[0] ?? '')
    ) {
      continue;
    }
    let variable = byPath.get(usage.path);
    if (!variable) {
      variable = {
        path: usage.path,
        segments: usage.segments,
        root: usage.segments[0] ?? '',
        required: false,
        type: null,
        kinds: [],
        formatters: [],
        inLoop: usage.segments.includes('[]'),
        occurrences: [],
      };
      byPath.set(usage.path, variable);
    }
    variable.required ||= usage.required;
    if (
      usage.type &&
      (!variable.type ||
        TYPE_RANK[usage.type] > TYPE_RANK[variable.type] ||
        STRONG.has(usage.kind))
    ) {
      variable.type = usage.type;
    }
    if (!variable.kinds.includes(usage.kind)) {
      variable.kinds.push(usage.kind);
    }
    for (const formatter of usage.formatters) {
      if (!variable.formatters.includes(formatter)) {
        variable.formatters.push(formatter);
      }
    }
    variable.occurrences.push(usage.loc);
  }
  for (const variable of byPath.values()) {
    if (
      !variable.type &&
      (variable.kinds.includes('output') || variable.kinds.includes('raw'))
    ) {
      variable.type = 'text';
    }
  }
  return [...byPath.values()].sort((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
  );
}

/** A schema built from what a template uses (a starting point to fill labels and examples). */
export function andesVariablesToSchema(
  variables: readonly AndesTemplateExtractedVariable[],
): AndesTemplateSchema {
  const schema: AndesTemplateSchema = {};
  for (const variable of variables) {
    let properties = schema;
    let node: AndesTemplateVariableSchema | null = null;
    variable.segments.forEach((step, index) => {
      const last = index === variable.segments.length - 1;
      if (step === '[]') {
        if (node) {
          node.type = 'list';
          node.items ??= { type: last ? (variable.type ?? 'text') : 'object' };
          node = node.items;
          node.properties ??= last ? undefined : {};
          if (node.properties) {
            properties = node.properties;
          }
        }
        return;
      }
      const existing: AndesTemplateVariableSchema | undefined =
        Object.prototype.hasOwnProperty.call(properties, step)
          ? properties[step]
          : undefined;
      const next: AndesTemplateVariableSchema = existing ?? {
        type: last ? (variable.type ?? 'text') : 'object',
      };
      if (!existing) {
        properties[step] = next;
      }
      if (last) {
        if (variable.type && (next.type === 'text' || !existing)) {
          next.type = variable.type;
        }
        if (variable.required && index === 0) {
          next.required = true;
        }
      } else if (variable.segments[index + 1] !== '[]') {
        if (next.type !== 'object') {
          next.type = 'object';
        }
        next.properties ??= {};
        properties = next.properties;
      }
      if (index === 0 && variable.required) {
        next.required = true;
      }
      node = next;
    });
  }
  return schema;
}

/* --------------------------------------------------------------------------------- validation */

export interface AndesTemplateValidateOptions extends WalkOptions {
  /** The partials `{{> name}}` may use; when given, other names are errors. */
  partials?: readonly string[] | undefined;
  /** Report schema variables marked `required` that the template never uses. Default true. */
  reportUnused?: boolean | undefined;
}

interface SchemaHit {
  node: AndesTemplateVariableSchema | null;
  /** The step that failed, and why. */
  failure: {
    index: number;
    reason: 'unknown' | 'not-object' | 'not-list';
    type?: AndesTemplateSchemaType | undefined;
    siblings: string[];
  } | null;
  open: boolean;
}

function lookupSchema(
  schema: AndesTemplateSchema,
  segments: readonly string[],
): SchemaHit {
  let node: AndesTemplateVariableSchema | null = null;
  let properties: AndesTemplateSchema | undefined = schema;
  for (let index = 0; index < segments.length; index++) {
    const step = segments[index];
    if (step === '[]') {
      if (!node || node.type !== 'list') {
        return {
          node: null,
          failure: {
            index,
            reason: 'not-list',
            type: node?.type,
            siblings: [],
          },
          open: false,
        };
      }
      if (!node.items) {
        return { node: null, failure: null, open: true };
      }
      node = node.items;
      properties = node.properties;
      continue;
    }
    if (
      node &&
      step === 'length' &&
      (node.type === 'list' || node.type === 'text')
    ) {
      node = { type: 'number' };
      properties = undefined;
      continue;
    }
    if (
      node &&
      node.type !== 'object' &&
      !(node.type === 'list' && /^\d+$/.test(present(step)))
    ) {
      return {
        node: null,
        failure: { index, reason: 'not-object', type: node.type, siblings: [] },
        open: false,
      };
    }
    const next: AndesTemplateVariableSchema | undefined =
      properties &&
      Object.prototype.hasOwnProperty.call(properties, present(step))
        ? properties[present(step)]
        : undefined;
    if (!next) {
      if (node?.open || (node && node.type === 'object' && !node.properties)) {
        return { node: null, failure: null, open: true };
      }
      return {
        node: null,
        failure: {
          index,
          reason: 'unknown',
          siblings: Object.keys(properties ?? {}),
        },
        open: false,
      };
    }
    node = next;
    properties = next.properties;
  }
  return { node, failure: null, open: false };
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(
        present(row[j]) + 1,
        present(row[j - 1]) + 1,
        present(previous) +
          ((a[i - 1] ?? '').toLowerCase() === (b[j - 1] ?? '').toLowerCase()
            ? 0
            : 1),
      );
      previous = current;
    }
  }
  return present(row[b.length]);
}

function suggestion(name: string, candidates: readonly string[]): string {
  let best = '';
  let bestScore = Infinity;
  for (const candidate of candidates) {
    const score = editDistance(name, candidate);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best && bestScore <= Math.max(2, Math.floor(name.length / 3))
    ? `; did you mean "${best}"?`
    : '';
}

/** Formatter inputs that also accept a variable of another type. */
function accepts(
  input: readonly AndesTemplateSchemaType[],
  type: AndesTemplateSchemaType,
): boolean {
  if (input.includes(type)) {
    return true;
  }
  if ((type === 'url' || type === 'image') && input.includes('text')) {
    return true;
  }
  return false;
}

function isConstant(
  expression: AndesTemplateExpression,
): { value: unknown } | null {
  if (expression.type === 'literal') {
    return { value: expression.value };
  }
  if (expression.type === 'not') {
    const inner = isConstant(expression.argument);
    return inner ? { value: !inner.value } : null;
  }
  return null;
}

/**
 * Checks a template against a schema and returns every issue with its severity and span: syntax
 * errors and unbalanced blocks, unknown variables (with a suggestion), properties read from a
 * value that has none, `#each` over something that is not a list, unknown formatters, wrong
 * argument counts, formatters given the wrong type, unreachable branches, `{{{ raw }}}` output,
 * unknown partials, and required schema variables the template never uses. `brand.*` and
 * `system.*` are always known.
 */
export function andesValidateTemplate(
  template: string | AndesTemplateAst,
  schema: AndesTemplateSchema = {},
  options: AndesTemplateValidateOptions = {},
): AndesTemplateSourceIssue[] {
  const { usages, ast } = walk(template, options);
  const issues: AndesTemplateSourceIssue[] = [...ast.errors];
  const formatters = {
    ...ANDES_TEMPLATE_BUILTIN_FORMATTERS,
    ...options.formatters,
  };
  const zero: AndesTemplatePosition = { offset: 0, line: 1, column: 1 };
  const add = (
    severity: AndesTemplateSourceIssueSeverity,
    code: string,
    message: string,
    loc: AndesTemplateLocation | null,
    path?: string,
  ) => {
    issues.push({
      severity,
      code,
      message,
      start: loc?.start ?? zero,
      end: loc?.end ?? zero,
      path,
    });
  };

  for (const name of ANDES_TEMPLATE_RESERVED_NAMESPACES) {
    if (Object.prototype.hasOwnProperty.call(schema, name)) {
      add(
        'warning',
        'reserved-namespace',
        `"${name}" is reserved: the render fills it, so the schema entry is ignored`,
        null,
        name,
      );
    }
  }
  const full: AndesTemplateSchema = {
    ...schema,
    ...ANDES_BRAND_VARIABLES_SCHEMA,
    ...ANDES_SYSTEM_VARIABLES_SCHEMA,
  };

  for (const usage of usages) {
    const hit = lookupSchema(full, usage.segments);
    if (hit.failure) {
      const { index, reason } = hit.failure;
      const prefix = andesTemplatePathFromSegments(
        usage.segments.slice(0, index),
      );
      const step = usage.segments[index] ?? '';
      if (reason === 'unknown') {
        add(
          'error',
          'unknown-variable',
          index === 0
            ? `Unknown variable "${step}"${suggestion(step, Object.keys(full))}`
            : `"${prefix}" has no field "${step}"${suggestion(step, hit.failure.siblings)}`,
          usage.loc,
          usage.path,
        );
      } else if (reason === 'not-list') {
        add(
          'error',
          'type-mismatch',
          `"${prefix}" is ${hit.failure.type ?? 'not a list'}, not a list`,
          usage.loc,
          usage.path,
        );
      } else {
        add(
          'error',
          'type-mismatch',
          `"${prefix}" is ${hit.failure.type}; it has no field "${step}"`,
          usage.loc,
          usage.path,
        );
      }
      continue;
    }
    const declared = hit.node?.type;
    if (!declared) {
      continue;
    }
    if (
      usage.kind === 'iterable' &&
      declared !== 'list' &&
      declared !== 'object'
    ) {
      add(
        'error',
        'not-a-list',
        `"#each" needs a list, but "${usage.path}" is ${declared}`,
        usage.loc,
        usage.path,
      );
    }
    if (
      (usage.kind === 'output' || usage.kind === 'raw') &&
      (declared === 'object' || declared === 'list') &&
      !usage.formatters.length
    ) {
      add(
        'warning',
        'object-output',
        `"${usage.path}" is ${declared === 'list' ? 'a list' : 'an object'}; write one of its fields, or use a formatter such as list or json`,
        usage.loc,
        usage.path,
      );
    }
    if (usage.formatters.length) {
      const formatter = formatters[usage.formatters[0] ?? ''];
      const input = formatter
        ? andesTemplateFormatterDefinition(formatter).input
        : undefined;
      if (input && !accepts(input, declared)) {
        add(
          'warning',
          'formatter-type',
          `"${usage.formatters[0]}" expects ${input.join(' or ')}, but "${usage.path}" is ${declared}`,
          usage.loc,
          usage.path,
        );
      }
    }
    if (usage.kind === 'raw') {
      add(
        'warning',
        'raw-output',
        `"${usage.path}" is written unescaped; only use {{{ }}} for HTML you trust`,
        usage.loc,
        usage.path,
      );
    }
  }

  // Formatters, their arguments, branches and partials.
  const visitExpression = (expression: AndesTemplateExpression) => {
    for (const pipe of pipesIn(expression)) {
      const formatter = Object.prototype.hasOwnProperty.call(
        formatters,
        pipe.formatter,
      )
        ? formatters[pipe.formatter]
        : undefined;
      if (!formatter) {
        add(
          'error',
          'unknown-formatter',
          `Unknown formatter "${pipe.formatter}"${suggestion(pipe.formatter, Object.keys(formatters))}`,
          pipe.loc,
        );
        continue;
      }
      const { minArgs = 0, maxArgs } =
        andesTemplateFormatterDefinition(formatter);
      if (
        pipe.args.length < minArgs ||
        (maxArgs !== undefined && pipe.args.length > maxArgs)
      ) {
        const wanted =
          maxArgs === undefined
            ? `at least ${minArgs}`
            : minArgs === maxArgs
              ? `${minArgs}`
              : `${minArgs} to ${maxArgs}`;
        add(
          'error',
          'formatter-arguments',
          `"${pipe.formatter}" takes ${wanted} argument${wanted === '1' ? '' : 's'}, not ${pipe.args.length}`,
          pipe.loc,
        );
      }
    }
  };
  const visit = (nodes: readonly AndesTemplateNode[]) => {
    for (const node of nodes) {
      switch (node.type) {
        case 'output':
          visitExpression(node.expression);
          break;
        case 'partial':
          if (node.context) {
            visitExpression(node.context);
          }
          if (options.partials && !options.partials.includes(node.name)) {
            add(
              'error',
              'unknown-partial',
              `Unknown partial "${node.name}"${suggestion(node.name, options.partials)}`,
              node.loc,
            );
          }
          break;
        case 'if': {
          const seen: string[] = [];
          let settled = false;
          node.branches.forEach((branch, index) => {
            visitExpression(branch.condition);
            const printed = andesPrintTemplateExpression(branch.condition);
            const constant = isConstant(branch.condition);
            if (settled) {
              add(
                'warning',
                'unreachable-branch',
                'This branch can never run: an earlier condition is always true',
                branch.loc,
              );
            } else if (seen.includes(printed)) {
              add(
                'warning',
                'unreachable-branch',
                `This branch can never run: "${printed}" is already tested above`,
                branch.loc,
              );
            } else if (constant) {
              const truthy = node.unless
                ? !constant.value
                : Boolean(constant.value);
              if (!truthy) {
                add(
                  'warning',
                  'unreachable-branch',
                  `This branch can never run: its condition is always false`,
                  branch.loc,
                );
              } else {
                settled = true;
                if (
                  index === 0 &&
                  !node.alternate &&
                  node.branches.length === 1
                ) {
                  add(
                    'info',
                    'constant-condition',
                    'The condition is always true: the block always renders',
                    branch.loc,
                  );
                }
              }
            }
            seen.push(printed);
            visit(branch.body);
          });
          if (node.alternate) {
            if (settled) {
              add(
                'warning',
                'unreachable-branch',
                'The else branch can never run: a condition above is always true',
                node.alternate.loc,
              );
            }
            visit(node.alternate.body);
          }
          break;
        }
        case 'each':
          visitExpression(node.iterable);
          visit(node.body);
          if (node.alternate) {
            visit(node.alternate.body);
          }
          break;
        case 'with':
          visitExpression(node.value);
          visit(node.body);
          if (node.alternate) {
            visit(node.alternate.body);
          }
          break;
        default:
          break;
      }
    }
  };
  visit(ast.body);

  if (options.reportUnused !== false) {
    const used = new Set(usages.map((usage) => usage.segments[0]));
    for (const [name, variable] of Object.entries(schema)) {
      if (
        variable.required &&
        !used.has(name) &&
        !ANDES_TEMPLATE_RESERVED_NAMESPACES.includes(name)
      ) {
        add(
          'info',
          'unused-variable',
          `"${name}" is required by the schema but the template never uses it`,
          null,
          name,
        );
      }
    }
  }

  const order: Record<AndesTemplateSourceIssueSeverity, number> = {
    error: 0,
    warning: 1,
    info: 2,
  };
  return issues.sort(
    (a, b) =>
      a.start.offset - b.start.offset || order[a.severity] - order[b.severity],
  );
}

/* -------------------------------------------------------------------------------- sample data */

export interface AndesTemplateSampleOptions {
  /** Items in each sample list. Default 2. */
  listLength?: number | undefined;
  /** Add `brand` and `system`. Default true. */
  includeReserved?: boolean | undefined;
  /** The brand to preview with. */
  brand?: AndesBrand | null | undefined;
  /** The fixed moment sample dates are built from. */
  now?: Date | string | number | undefined;
}

/** A light grey pixel: a neutral picture that stretches to any image slot in a preview. */
const PLACEHOLDER_IMAGE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGN4+vw1AAVsArjSAflTAAAAAElFTkSuQmCC';

function words(name: string): string {
  let out = '';
  for (const ch of name) {
    out +=
      ch >= 'A' && ch <= 'Z'
        ? ` ${ch.toLowerCase()}`
        : ch === '_' || ch === '-'
          ? ' '
          : ch;
  }
  out = out.trim();
  return out ? (out[0] ?? '').toUpperCase() + out.slice(1) : 'Value';
}

function clone(value: unknown): unknown {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function sampleValue(
  variable: AndesTemplateVariableSchema,
  name: string,
  position: number,
  options: AndesTemplateSampleOptions,
  depth: number,
): unknown {
  if (variable.example !== undefined) {
    return clone(variable.example);
  }
  if (variable.default !== undefined) {
    return clone(variable.default);
  }
  const lower = name.toLowerCase();
  const n = position + 1;
  const now =
    options.now === undefined
      ? new Date('2026-03-14T15:30:00Z')
      : new Date(options.now);
  switch (variable.type) {
    case 'number':
      if (
        lower.includes('price') ||
        lower.includes('total') ||
        lower.includes('amount') ||
        lower.includes('cost')
      ) {
        return Math.round((49.9 * n + 10) * 100) / 100;
      }
      if (
        lower.includes('quantity') ||
        lower.includes('qty') ||
        lower.includes('count')
      ) {
        return n + 1;
      }
      return 42 * n;
    case 'boolean':
      return true;
    case 'date':
      return new Date(now.getTime() + position * 86_400_000).toISOString();
    case 'image':
      return PLACEHOLDER_IMAGE;
    case 'url':
      return `https://example.com/${encodeURIComponent(lower || 'link')}`;
    case 'list': {
      const items = variable.items ?? { type: 'text' };
      return Array.from({ length: options.listLength ?? 2 }, (_, i) =>
        depth > 6
          ? null
          : sampleValue(
              items,
              name.endsWith('s') ? name.slice(0, -1) : name,
              i,
              options,
              depth + 1,
            ),
      );
    }
    case 'object': {
      const out: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(variable.properties ?? {})) {
        if (key !== '__proto__' && depth <= 6) {
          out[key] = sampleValue(child, key, position, options, depth + 1);
        }
      }
      return out;
    }
    default: {
      if (lower.includes('email')) {
        return position
          ? `ana.torres+${n}@example.com`
          : 'ana.torres@example.com';
      }
      if (lower === 'name' || lower.endsWith('name')) {
        return ['Ana Torres', 'Luis Quispe', 'María Rojas', 'Jorge Huamán'][
          position % 4
        ];
      }
      if (lower.includes('phone')) {
        return '+51 987 654 321';
      }
      if (lower.includes('city')) {
        return ['Lima', 'Cusco', 'Arequipa'][position % 3];
      }
      const label = variable.label ?? words(name);
      return position ? `${label} ${n}` : label;
    }
  }
}

/**
 * Preview data from a schema: each variable's `example`, else its `default`, else a value made
 * for its type and name (names, emails, prices, dates, a placeholder image), plus `brand` and
 * `system` unless turned off.
 */
export function andesSampleDataFromSchema(
  schema: AndesTemplateSchema,
  options: AndesTemplateSampleOptions = {},
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const [name, variable] of Object.entries(schema)) {
    if (
      name !== '__proto__' &&
      !ANDES_TEMPLATE_RESERVED_NAMESPACES.includes(name)
    ) {
      data[name] = sampleValue(variable, name, 0, options, 0);
    }
  }
  if (options.includeReserved !== false) {
    data['brand'] = andesResolveBrand(
      options.brand ?? {
        name: 'Andes Coffee',
        logoUrl: PLACEHOLDER_IMAGE,
        address: 'Av. Larco 345, Miraflores, Lima',
      },
    );
    data['system'] = andesSystemVariables({
      now: options.now ?? '2026-03-14T15:30:00Z',
      unsubscribeUrl: 'https://example.com/unsubscribe',
      preferencesUrl: 'https://example.com/preferences',
      viewInBrowserUrl: 'https://example.com/view',
      appName: 'Andes',
      appUrl: 'https://example.com',
    });
  }
  return data;
}
