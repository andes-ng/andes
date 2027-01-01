import type {
  AndesTemplateAst,
  AndesTemplateExpression,
  AndesTemplateSourceIssue,
  AndesTemplateLocation,
  AndesTemplateNode,
  AndesTemplatePathExpression,
} from './template-ast';
import {
  AndesTemplateLimitError,
  AndesTemplateRenderError,
} from './template-errors';
import {
  andesCleanPlainText,
  andesEscapeAttribute,
  andesEscapeHtml,
  andesEscapeMarkdown,
  andesIsSafeCssValue,
  andesIsSafeImageUrl,
  andesIsSafeUrl,
  ANDES_TEMPLATE_BLOCKED_URL,
  ANDES_TEMPLATE_URL_ATTRIBUTES,
  AndesTemplateHtmlTracker,
  AndesTemplateSafeHtml,
  type AndesTemplateEscapeMode,
  type AndesTemplateImagePolicy,
  type AndesTemplateUrlPolicy,
} from './template-escape';
import {
  ANDES_TEMPLATE_BUILTIN_FORMATTERS,
  andesTemplateFormatterDefinition,
  andesTemplateValueToString,
  type AndesTemplateFormatterContext,
  type AndesTemplateFormatterRegistry,
} from './template-formatters';
import {
  andesParseTemplate,
  ANDES_TEMPLATE_FORBIDDEN_KEYS,
} from './template-parser';
import { andesPrintTemplate, andesPrintTemplatePath } from './template-printer';
import { present } from './present';

/** What a render writes for a variable the data does not have. */
export type AndesTemplateMissingPolicy =
  'error' | 'empty' | 'keep' | 'placeholder';

export interface AndesTemplateEngineRenderOptions {
  /**
   * How values are escaped. `html` (the default) escapes each value for where it lands in the
   * markup: text, an attribute, a URL, a style; `attr` and `url` escape everything for one
   * attribute or URL part; `text` writes plain text (control characters removed); `markdown`
   * escapes Markdown; `none` writes values as they are.
   */
  escape?: AndesTemplateEscapeMode | undefined;
  /** `empty` (default) writes nothing; `keep` writes the tag back; `placeholder` writes `[path]`; `error` throws. */
  missing?: AndesTemplateMissingPolicy | undefined;
  /** The text `placeholder` writes for a missing variable. Default: `[path]`. */
  placeholder?: ((path: string) => string) | undefined;
  /** BCP 47 locale for the formatters. Default `en`. */
  locale?: string | undefined;
  /** IANA time zone for dates and times. Default: the runtime's. */
  timeZone?: string | undefined;
  /** The currency `currency` uses without an argument. Default `USD`. */
  currency?: string | undefined;
  /** "Now" for `relativeTime`. Default: the moment of the render. */
  now?: Date | string | number | undefined;
  /** Formatters to add to (or replace in) the built-in set. */
  formatters?: AndesTemplateFormatterRegistry | undefined;
  /** Templates `{{> name}}` can include, as source or parsed. */
  partials?: Readonly<Record<string, string | AndesTemplateAst>> | undefined;
  /** Write `{{{ raw }}}` values unescaped (default). Off: they are escaped like any value. */
  allowRaw?: boolean | undefined;
  /** Which links are allowed in `href` and other URL attributes. */
  urlPolicy?: AndesTemplateUrlPolicy | undefined;
  /** Which images are allowed in `src`. */
  imagePolicy?: AndesTemplateImagePolicy | undefined;
  /** Loop iterations allowed in one render. Default 10 000. */
  maxIterations?: number | undefined;
  /** Characters a render may write. Default 1 000 000. */
  maxOutputSize?: number | undefined;
  /** Nesting of blocks and partials. Default 32. */
  maxDepth?: number | undefined;
}

export interface AndesTemplateEngineRenderResult {
  output: string;
  /** The variables the data did not have, as written in the template, in order of first use. */
  missing: string[];
  /** Values refused or replaced for safety (a `javascript:` link, a value inside a script). */
  warnings: AndesTemplateSourceIssue[];
}

interface Frame {
  names: Map<string, unknown>;
  context: unknown;
  /** Bare names are looked up in `context` first (an `#each` or `#with` without `as`). */
  bare: boolean;
  loop: { index: number; key: string | number; length: number } | null;
}

const IMAGE_ATTRIBUTES: readonly string[] = [
  'src',
  'srcset',
  'poster',
  'background',
];
const IMAGE_TAGS: readonly string[] = ['img', 'source', 'input'];

const has = (value: object, key: string) =>
  Object.prototype.hasOwnProperty.call(value, key);

/** Reads `key` of `value` the safe way: own properties only, never the prototype chain. */
export function andesReadTemplateProperty(
  value: unknown,
  key: string | number,
): unknown {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof key === 'string' && ANDES_TEMPLATE_FORBIDDEN_KEYS.includes(key)) {
    return undefined;
  }
  if (typeof value === 'string') {
    return key === 'length' ? value.length : undefined;
  }
  if (Array.isArray(value)) {
    if (key === 'length') {
      return value.length;
    }
    const index = typeof key === 'number' ? key : Number(key);
    if (!Number.isInteger(index)) {
      return undefined;
    }
    return value[index < 0 ? value.length + index : index];
  }
  if (value instanceof Map) {
    return value.get(key);
  }
  if (typeof value === 'object') {
    const name = String(key);
    return has(value, name)
      ? (value as Record<string, unknown>)[name]
      : undefined;
  }
  return undefined;
}

/** `[]`, `''`, `0`, `false`, `null` and `undefined` are false; everything else is true. */
export function andesIsTemplateTruthy(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (value instanceof AndesTemplateSafeHtml) {
    return value.html !== '';
  }
  return Boolean(value);
}

function comparable(value: unknown): unknown {
  return value instanceof Date ? value.getTime() : value;
}

function compare(
  operator: string,
  leftValue: unknown,
  rightValue: unknown,
): boolean {
  let left = comparable(leftValue);
  let right = comparable(rightValue);
  if (
    typeof left === 'number' &&
    typeof right === 'string' &&
    right.trim() !== '' &&
    Number.isFinite(Number(right))
  ) {
    right = Number(right);
  } else if (
    typeof right === 'number' &&
    typeof left === 'string' &&
    left.trim() !== '' &&
    Number.isFinite(Number(left))
  ) {
    left = Number(left);
  }
  switch (operator) {
    case '==':
      return (
        left === right ||
        (left === null && right === undefined) ||
        (left === undefined && right === null)
      );
    case '!=':
      return !(
        left === right ||
        (left === null && right === undefined) ||
        (left === undefined && right === null)
      );
  }
  const ordered =
    (typeof left === 'number' && typeof right === 'number') ||
    (typeof left === 'string' && typeof right === 'string');
  if (!ordered) {
    return false;
  }
  const l = left as number | string;
  const r = right as number | string;
  switch (operator) {
    case '<':
      return l < r;
    case '<=':
      return l <= r;
    case '>':
      return l > r;
    default:
      return l >= r;
  }
}

/** The path a missing-variable report names: `user.name`, `items[0].price`. */
function pathName(path: AndesTemplatePathExpression): string {
  return andesPrintTemplatePath({
    ...path,
    segments: path.segments.map((s) => ({ ...s, optional: false })),
  });
}

function firstPath(
  expression: AndesTemplateExpression,
): AndesTemplatePathExpression | null {
  switch (expression.type) {
    case 'path':
      return expression;
    case 'binary':
      return firstPath(expression.left) ?? firstPath(expression.right);
    case 'pipe':
      return firstPath(expression.input);
    case 'not':
      return firstPath(expression.argument);
    default:
      return null;
  }
}

class Renderer {
  private readonly parts: string[] = [];
  private size = 0;
  private iterations = 0;
  private depth = 0;
  private frames: Frame[] = [];
  private readonly tracker: AndesTemplateHtmlTracker | null;
  private readonly formatters: AndesTemplateFormatterRegistry;
  private readonly context: AndesTemplateFormatterContext;
  private readonly partials = new Map<string, AndesTemplateAst>();
  private readonly missingPaths: string[] = [];
  readonly warnings: AndesTemplateSourceIssue[] = [];
  private source = '';
  private readonly mode: AndesTemplateEscapeMode;
  private readonly maxIterations: number;
  private readonly maxOutputSize: number;
  private readonly maxDepth: number;

  constructor(
    private readonly root: unknown,
    private readonly options: AndesTemplateEngineRenderOptions,
  ) {
    this.mode = options.escape ?? 'html';
    this.tracker = this.mode === 'html' ? new AndesTemplateHtmlTracker() : null;
    this.formatters = {
      ...ANDES_TEMPLATE_BUILTIN_FORMATTERS,
      ...options.formatters,
    };
    const now = options.now === undefined ? new Date() : new Date(options.now);
    this.context = {
      locale: options.locale ?? 'en',
      timeZone: options.timeZone,
      currency: options.currency ?? 'USD',
      now: Number.isNaN(now.getTime()) ? new Date() : now,
    };
    this.maxIterations = options.maxIterations ?? 10_000;
    this.maxOutputSize = options.maxOutputSize ?? 1_000_000;
    this.maxDepth = options.maxDepth ?? 32;
  }

  get missing(): string[] {
    return this.missingPaths;
  }

  output(): string {
    return this.parts.join('');
  }

  run(ast: AndesTemplateAst): void {
    this.source = ast.source;
    this.nodes(ast.body);
  }

  private write(text: string, location: AndesTemplateLocation | null): void {
    if (!text) {
      return;
    }
    this.size += text.length;
    if (this.size > this.maxOutputSize) {
      throw new AndesTemplateLimitError(
        'maxOutputSize',
        this.maxOutputSize,
        location?.start ?? null,
      );
    }
    this.parts.push(text);
  }

  private warn(
    code: string,
    message: string,
    location: AndesTemplateLocation,
    path?: string,
  ): void {
    if (this.warnings.length < 200) {
      this.warnings.push({
        severity: 'warning',
        code,
        message,
        start: location.start,
        end: location.end,
        path,
      });
    }
  }

  private enter(location: AndesTemplateLocation): void {
    this.depth++;
    if (this.depth > this.maxDepth) {
      throw new AndesTemplateLimitError(
        'maxDepth',
        this.maxDepth,
        location.start,
      );
    }
  }

  private nodes(nodes: readonly AndesTemplateNode[]): void {
    for (const node of nodes) {
      this.node(node);
    }
  }

  private block(
    nodes: readonly AndesTemplateNode[],
    location: AndesTemplateLocation,
    frame?: Frame,
  ): void {
    this.enter(location);
    if (frame) {
      this.frames.push(frame);
    }
    this.nodes(nodes);
    if (frame) {
      this.frames.pop();
    }
    this.depth--;
  }

  private node(node: AndesTemplateNode): void {
    switch (node.type) {
      case 'text':
        this.write(node.value, node.loc);
        this.tracker?.feed(node.value);
        return;
      case 'comment':
        return;
      case 'output':
        this.outputNode(node.expression, node.raw, node.loc);
        return;
      case 'if': {
        for (const branch of node.branches) {
          const truthy = andesIsTemplateTruthy(this.evaluate(branch.condition));
          if (node.unless ? !truthy : truthy) {
            this.block(branch.body, node.loc);
            return;
          }
        }
        if (node.alternate) {
          this.block(node.alternate.body, node.loc);
        }
        return;
      }
      case 'each':
        this.each(node);
        return;
      case 'with': {
        const value = this.evaluate(node.value);
        if (!andesIsTemplateTruthy(value)) {
          if (node.alternate) {
            this.block(node.alternate.body, node.loc);
          }
          return;
        }
        const names = new Map<string, unknown>();
        if (node.alias) {
          names.set(node.alias, value);
        }
        this.block(node.body, node.loc, {
          names,
          context: value,
          bare: !node.alias,
          loop: null,
        });
        return;
      }
      case 'partial':
        this.partial(node.name, node.context, node.loc);
        return;
    }
  }

  private each(node: Extract<AndesTemplateNode, { type: 'each' }>): void {
    const iterable = this.evaluate(node.iterable);
    let entries: [string | number, unknown][] = [];
    if (Array.isArray(iterable)) {
      entries = iterable.map((value, index) => [index, value]);
    } else if (iterable instanceof Map) {
      entries = [...iterable.entries()].map(([key, value]) => [
        String(key),
        value,
      ]);
    } else if (
      iterable &&
      typeof iterable === 'object' &&
      !(iterable instanceof Date)
    ) {
      entries = Object.keys(iterable)
        .filter((key) => !ANDES_TEMPLATE_FORBIDDEN_KEYS.includes(key))
        .map((key) => [key, (iterable as Record<string, unknown>)[key]]);
    }
    if (!entries.length) {
      if (node.alternate) {
        this.block(node.alternate.body, node.loc);
      }
      return;
    }
    this.enter(node.loc);
    entries.forEach(([key, value], position) => {
      this.iterations++;
      if (this.iterations > this.maxIterations) {
        throw new AndesTemplateLimitError(
          'maxIterations',
          this.maxIterations,
          node.loc.start,
        );
      }
      const names = new Map<string, unknown>();
      if (node.item) {
        names.set(node.item, value);
      }
      if (node.index) {
        names.set(node.index, key);
      }
      this.frames.push({
        names,
        context: value,
        bare: !node.item,
        loop: { index: position, key, length: entries.length },
      });
      this.nodes(node.body);
      this.frames.pop();
    });
    this.depth--;
  }

  private partial(
    name: string,
    contextExpression: AndesTemplateExpression | null,
    location: AndesTemplateLocation,
  ): void {
    const partials = this.options.partials ?? {};
    const entry = has(partials, name) ? partials[name] : undefined;
    if (entry === undefined) {
      throw new AndesTemplateRenderError(
        'unknown-partial',
        `Unknown partial "${name}"`,
        location.start,
      );
    }
    let ast = this.partials.get(name);
    if (!ast) {
      ast = typeof entry === 'string' ? andesParseTemplate(entry) : entry;
      this.partials.set(name, ast);
    }
    const frame: Frame | undefined = contextExpression
      ? (() => {
          const value = this.evaluate(contextExpression);
          return { names: new Map(), context: value, bare: true, loop: null };
        })()
      : undefined;
    const outer = this.source;
    this.source = ast.source;
    if (frame) {
      // A partial given a context sees that context and the root data only, like a function call.
      const saved = this.frames;
      this.frames = [];
      try {
        this.block(ast.body, location, frame);
      } finally {
        this.frames = saved;
      }
    } else {
      this.block(ast.body, location);
    }
    this.source = outer;
  }

  /* ----------------------------------------------------------------------------- expressions */

  private lookup(path: AndesTemplatePathExpression): unknown {
    const { root } = path;
    let value: unknown;
    if (root === 'this') {
      const frame = [...this.frames]
        .reverse()
        .find((f) => f.context !== undefined);
      value = frame ? frame.context : this.root;
    } else if (root === '@root') {
      value = this.root;
    } else if (root.startsWith('@')) {
      const loop = [...this.frames].reverse().find((f) => f.loop)?.loop;
      if (!loop) {
        value = undefined;
      } else if (root === '@index') {
        value = loop.index;
      } else if (root === '@number') {
        value = loop.index + 1;
      } else if (root === '@key') {
        value = loop.key;
      } else if (root === '@first') {
        value = loop.index === 0;
      } else if (root === '@last') {
        value = loop.index === loop.length - 1;
      } else if (root === '@length') {
        value = loop.length;
      } else {
        value = undefined;
      }
    } else {
      let found = false;
      for (let i = this.frames.length - 1; i >= 0 && !found; i--) {
        const frame = present(this.frames[i]);
        if (frame.names.has(root)) {
          value = frame.names.get(root);
          found = true;
        } else if (
          frame.bare &&
          frame.context &&
          typeof frame.context === 'object'
        ) {
          const inner = andesReadTemplateProperty(frame.context, root);
          if (inner !== undefined) {
            value = inner;
            found = true;
          }
        }
      }
      if (!found) {
        value = andesReadTemplateProperty(this.root, root);
      }
    }
    for (const segment of path.segments) {
      value = andesReadTemplateProperty(value, segment.key);
      if (value === undefined) {
        return undefined;
      }
    }
    return value;
  }

  evaluate(expression: AndesTemplateExpression): unknown {
    switch (expression.type) {
      case 'literal':
        return expression.value;
      case 'path':
        return this.lookup(expression);
      case 'not':
        return !andesIsTemplateTruthy(this.evaluate(expression.argument));
      case 'binary': {
        const { operator } = expression;
        const left = this.evaluate(expression.left);
        if (operator === '&&') {
          return andesIsTemplateTruthy(left)
            ? this.evaluate(expression.right)
            : left;
        }
        if (operator === '||') {
          return andesIsTemplateTruthy(left)
            ? left
            : this.evaluate(expression.right);
        }
        if (operator === '??') {
          return left === undefined || left === null
            ? this.evaluate(expression.right)
            : left;
        }
        return compare(operator, left, this.evaluate(expression.right));
      }
      case 'pipe':
        return this.pipe(expression, this.evaluate(expression.input));
    }
  }

  private pipe(
    expression: Extract<AndesTemplateExpression, { type: 'pipe' }>,
    input: unknown,
  ): unknown {
    const formatter = has(this.formatters, expression.formatter)
      ? this.formatters[expression.formatter]
      : undefined;
    if (!formatter) {
      throw new AndesTemplateRenderError(
        'unknown-formatter',
        `Unknown formatter "${expression.formatter}"`,
        expression.loc.start,
      );
    }
    const args = expression.args.map((arg) => this.evaluate(arg));
    return andesTemplateFormatterDefinition(formatter).format(
      input,
      args,
      this.context,
    );
  }

  /* ---------------------------------------------------------------------------------- output */

  private outputNode(
    expression: AndesTemplateExpression,
    raw: boolean,
    location: AndesTemplateLocation,
  ): void {
    const chain: Extract<AndesTemplateExpression, { type: 'pipe' }>[] = [];
    let base = expression;
    while (base.type === 'pipe') {
      chain.unshift(base);
      base = base.input;
    }
    let value = this.evaluate(base);
    const path = firstPath(base);
    const optional = path?.segments.some((s) => s.optional) ?? false;
    if (
      value === undefined &&
      !chain.some((p) => p.formatter === 'default') &&
      !optional
    ) {
      const name = path
        ? pathName(path)
        : andesPrintTemplate([
            {
              type: 'output',
              expression: base,
              raw: false,
              trim: { before: false, after: false },
              loc: location,
            },
          ]);
      if (!this.missingPaths.includes(name)) {
        this.missingPaths.push(name);
      }
      const policy = this.options.missing ?? 'empty';
      if (policy === 'error') {
        throw new AndesTemplateRenderError(
          'missing-variable',
          `Missing variable "${name}"`,
          location.start,
          name,
        );
      }
      if (policy === 'keep') {
        const original = this.source.slice(
          location.start.offset,
          location.end.offset,
        );
        this.emit(original, false, location, name);
      } else if (policy === 'placeholder') {
        this.emit(
          (this.options.placeholder ?? ((p: string) => `[${p}]`))(name),
          false,
          location,
          name,
        );
      }
      return;
    }
    for (const pipe of chain) {
      value = this.pipe(pipe, value);
    }
    this.emit(
      value,
      raw && this.options.allowRaw !== false,
      location,
      path ? pathName(path) : undefined,
    );
  }

  private emit(
    value: unknown,
    raw: boolean,
    location: AndesTemplateLocation,
    path?: string,
  ): void {
    if (value === undefined || value === null) {
      return;
    }
    const safe = value instanceof AndesTemplateSafeHtml;
    const text = andesTemplateValueToString(value);
    switch (this.mode) {
      case 'none':
        this.write(text, location);
        return;
      case 'text':
        this.write(raw ? text : andesCleanPlainText(text), location);
        return;
      case 'markdown':
        this.write(raw || safe ? text : andesEscapeMarkdown(text), location);
        return;
      case 'url':
        this.write(raw ? text : encodeURIComponent(text), location);
        return;
      case 'attr':
        this.write(raw ? text : andesEscapeAttribute(text), location);
        return;
      case 'html':
        this.emitHtml(text, raw, safe, location, path);
        return;
    }
  }

  private emitHtml(
    text: string,
    raw: boolean,
    safe: boolean,
    location: AndesTemplateLocation,
    path?: string,
  ): void {
    const tracker = this.tracker as AndesTemplateHtmlTracker;
    const context = tracker.context;
    const refuse = (code: string, message: string) => {
      this.warn(code, message, location, path);
    };
    if (
      raw ||
      (safe && (context.kind === 'text' || context.kind === 'rcdata'))
    ) {
      this.write(text, location);
      tracker.feed(text);
      return;
    }
    switch (context.kind) {
      case 'text':
      case 'rcdata':
      case 'comment':
        this.write(andesEscapeHtml(text), location);
        return;
      case 'script':
        refuse('unsafe-context', 'A value inside a <script> was left out');
        return;
      case 'style':
        if (andesIsSafeCssValue(text)) {
          this.write(text, location);
        } else {
          refuse(
            'unsafe-css',
            'A CSS value with characters that could change the style sheet was left out',
          );
        }
        return;
      case 'tag':
      case 'attr-name': {
        let ok = text.length > 0 && !text.toLowerCase().startsWith('on');
        for (const ch of text) {
          const code = ch.charCodeAt(0);
          ok &&=
            (code >= 48 && code <= 57) ||
            (code >= 65 && code <= 90) ||
            (code >= 97 && code <= 122) ||
            ch === '-' ||
            ch === '_';
        }
        if (ok) {
          this.write(text, location);
          tracker.feed(text);
        } else if (text) {
          refuse(
            'unsafe-attribute',
            'A value written as an attribute name was left out',
          );
        }
        return;
      }
      case 'attr': {
        const quoted = context.quote !== '';
        const name = context.name;
        let value = text;
        if (name.startsWith('on')) {
          refuse(
            'unsafe-attribute',
            `A value inside the event handler "${name}" was left out`,
          );
          return;
        }
        if (name === 'style') {
          if (!andesIsSafeCssValue(value)) {
            refuse(
              'unsafe-css',
              'A style value with characters that could add declarations was left out',
            );
            return;
          }
        } else if (ANDES_TEMPLATE_URL_ATTRIBUTES.includes(name)) {
          const image =
            IMAGE_ATTRIBUTES.includes(name) &&
            (name !== 'src' || IMAGE_TAGS.includes(context.tag));
          if (context.atStart) {
            const allowed = image
              ? andesIsSafeImageUrl(value, this.options.imagePolicy)
              : andesIsSafeUrl(value, this.options.urlPolicy);
            if (!allowed && value.trim() !== '') {
              refuse(
                image ? 'blocked-image' : 'blocked-url',
                `${image ? 'An image' : 'A link'} with a URL the policy does not allow was replaced`,
              );
              value = ANDES_TEMPLATE_BLOCKED_URL;
            }
          } else if (!tracker.attributeValueHasUrlStart()) {
            // The scheme is not settled yet: encode, so data cannot finish writing one.
            value = encodeURIComponent(value);
          }
        }
        tracker.wroteValue(value);
        this.write(andesEscapeAttribute(value, quoted), location);
        return;
      }
    }
  }
}

function toAst(template: string | AndesTemplateAst): AndesTemplateAst {
  return typeof template === 'string' ? andesParseTemplate(template) : template;
}

/** Renders a template and reports the missing variables and the values refused for safety. */
export function andesRenderTemplateDetailed(
  template: string | AndesTemplateAst,
  data: unknown,
  options: AndesTemplateEngineRenderOptions = {},
): AndesTemplateEngineRenderResult {
  const ast = toAst(template);
  const root = data !== null && typeof data === 'object' ? data : {};
  const renderer = new Renderer(root, options);
  renderer.run(ast);
  return {
    output: renderer.output(),
    missing: renderer.missing,
    warnings: renderer.warnings,
  };
}

/**
 * Renders a template (source or parsed) with data. Throws an `AndesTemplateSyntaxError` for a template
 * that does not parse, and an `AndesTemplateRenderError` for an unknown formatter or partial, a missing
 * variable under `missing: 'error'`, or a limit reached.
 */
export function andesRenderTemplate(
  template: string | AndesTemplateAst,
  data: unknown,
  options: AndesTemplateEngineRenderOptions = {},
): string {
  return andesRenderTemplateDetailed(template, data, options).output;
}
