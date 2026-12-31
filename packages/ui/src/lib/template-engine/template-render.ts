import type {
  TemplateAst,
  TemplateExpression,
  TemplateIssue,
  TemplateLocation,
  TemplateNode,
  TemplatePathExpression,
} from './template-ast';
import { TemplateLimitError, TemplateRenderError } from './template-errors';
import {
  cleanPlainText,
  escapeAttribute,
  escapeHtml,
  escapeMarkdown,
  isSafeCssValue,
  isSafeImageUrl,
  isSafeUrl,
  TEMPLATE_BLOCKED_URL,
  TEMPLATE_URL_ATTRIBUTES,
  TemplateHtmlTracker,
  TemplateSafeHtml,
  type TemplateEscapeMode,
  type TemplateImagePolicy,
  type TemplateUrlPolicy,
} from './template-escape';
import {
  TEMPLATE_FORMATTERS,
  templateFormatterDefinition,
  templateValueToString,
  type TemplateFormatterContext,
  type TemplateFormatterRegistry,
} from './template-formatters';
import { parseTemplate, TEMPLATE_FORBIDDEN_KEYS } from './template-parser';
import { printTemplate, printTemplatePath } from './template-printer';
import { present } from './present';

/** What a render writes for a variable the data does not have. */
export type TemplateMissingPolicy = 'error' | 'empty' | 'keep' | 'placeholder';

export interface TemplateRenderOptions {
  /**
   * How values are escaped. `html` (the default) escapes each value for where it lands in the
   * markup: text, an attribute, a URL, a style; `attr` and `url` escape everything for one
   * attribute or URL part; `text` writes plain text (control characters removed); `markdown`
   * escapes Markdown; `none` writes values as they are.
   */
  escape?: TemplateEscapeMode | undefined;
  /** `empty` (default) writes nothing; `keep` writes the tag back; `placeholder` writes `[path]`; `error` throws. */
  missing?: TemplateMissingPolicy | undefined;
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
  formatters?: TemplateFormatterRegistry | undefined;
  /** Templates `{{> name}}` can include, as source or parsed. */
  partials?: Readonly<Record<string, string | TemplateAst>> | undefined;
  /** Write `{{{ raw }}}` values unescaped (default). Off: they are escaped like any value. */
  allowRaw?: boolean | undefined;
  /** Which links are allowed in `href` and other URL attributes. */
  urlPolicy?: TemplateUrlPolicy | undefined;
  /** Which images are allowed in `src`. */
  imagePolicy?: TemplateImagePolicy | undefined;
  /** Loop iterations allowed in one render. Default 10 000. */
  maxIterations?: number | undefined;
  /** Characters a render may write. Default 1 000 000. */
  maxOutputSize?: number | undefined;
  /** Nesting of blocks and partials. Default 32. */
  maxDepth?: number | undefined;
}

export interface TemplateRenderResult {
  output: string;
  /** The variables the data did not have, as written in the template, in order of first use. */
  missing: string[];
  /** Values refused or replaced for safety (a `javascript:` link, a value inside a script). */
  warnings: TemplateIssue[];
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
export function readTemplateProperty(
  value: unknown,
  key: string | number,
): unknown {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof key === 'string' && TEMPLATE_FORBIDDEN_KEYS.includes(key)) {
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
export function isTemplateTruthy(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (value instanceof TemplateSafeHtml) {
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
function pathName(path: TemplatePathExpression): string {
  return printTemplatePath({
    ...path,
    segments: path.segments.map((s) => ({ ...s, optional: false })),
  });
}

function firstPath(
  expression: TemplateExpression,
): TemplatePathExpression | null {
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
  private readonly tracker: TemplateHtmlTracker | null;
  private readonly formatters: TemplateFormatterRegistry;
  private readonly context: TemplateFormatterContext;
  private readonly partials = new Map<string, TemplateAst>();
  private readonly missingPaths: string[] = [];
  readonly warnings: TemplateIssue[] = [];
  private source = '';
  private readonly mode: TemplateEscapeMode;
  private readonly maxIterations: number;
  private readonly maxOutputSize: number;
  private readonly maxDepth: number;

  constructor(
    private readonly root: unknown,
    private readonly options: TemplateRenderOptions,
  ) {
    this.mode = options.escape ?? 'html';
    this.tracker = this.mode === 'html' ? new TemplateHtmlTracker() : null;
    this.formatters = { ...TEMPLATE_FORMATTERS, ...options.formatters };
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

  run(ast: TemplateAst): void {
    this.source = ast.source;
    this.nodes(ast.body);
  }

  private write(text: string, location: TemplateLocation | null): void {
    if (!text) {
      return;
    }
    this.size += text.length;
    if (this.size > this.maxOutputSize) {
      throw new TemplateLimitError(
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
    location: TemplateLocation,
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

  private enter(location: TemplateLocation): void {
    this.depth++;
    if (this.depth > this.maxDepth) {
      throw new TemplateLimitError('maxDepth', this.maxDepth, location.start);
    }
  }

  private nodes(nodes: readonly TemplateNode[]): void {
    for (const node of nodes) {
      this.node(node);
    }
  }

  private block(
    nodes: readonly TemplateNode[],
    location: TemplateLocation,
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

  private node(node: TemplateNode): void {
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
          const truthy = isTemplateTruthy(this.evaluate(branch.condition));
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
        if (!isTemplateTruthy(value)) {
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

  private each(node: Extract<TemplateNode, { type: 'each' }>): void {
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
        .filter((key) => !TEMPLATE_FORBIDDEN_KEYS.includes(key))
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
        throw new TemplateLimitError(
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
    contextExpression: TemplateExpression | null,
    location: TemplateLocation,
  ): void {
    const partials = this.options.partials ?? {};
    const entry = has(partials, name) ? partials[name] : undefined;
    if (entry === undefined) {
      throw new TemplateRenderError(
        'unknown-partial',
        `Unknown partial "${name}"`,
        location.start,
      );
    }
    let ast = this.partials.get(name);
    if (!ast) {
      ast = typeof entry === 'string' ? parseTemplate(entry) : entry;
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

  private lookup(path: TemplatePathExpression): unknown {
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
          const inner = readTemplateProperty(frame.context, root);
          if (inner !== undefined) {
            value = inner;
            found = true;
          }
        }
      }
      if (!found) {
        value = readTemplateProperty(this.root, root);
      }
    }
    for (const segment of path.segments) {
      value = readTemplateProperty(value, segment.key);
      if (value === undefined) {
        return undefined;
      }
    }
    return value;
  }

  evaluate(expression: TemplateExpression): unknown {
    switch (expression.type) {
      case 'literal':
        return expression.value;
      case 'path':
        return this.lookup(expression);
      case 'not':
        return !isTemplateTruthy(this.evaluate(expression.argument));
      case 'binary': {
        const { operator } = expression;
        const left = this.evaluate(expression.left);
        if (operator === '&&') {
          return isTemplateTruthy(left)
            ? this.evaluate(expression.right)
            : left;
        }
        if (operator === '||') {
          return isTemplateTruthy(left)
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
    expression: Extract<TemplateExpression, { type: 'pipe' }>,
    input: unknown,
  ): unknown {
    const formatter = has(this.formatters, expression.formatter)
      ? this.formatters[expression.formatter]
      : undefined;
    if (!formatter) {
      throw new TemplateRenderError(
        'unknown-formatter',
        `Unknown formatter "${expression.formatter}"`,
        expression.loc.start,
      );
    }
    const args = expression.args.map((arg) => this.evaluate(arg));
    return templateFormatterDefinition(formatter).format(
      input,
      args,
      this.context,
    );
  }

  /* ---------------------------------------------------------------------------------- output */

  private outputNode(
    expression: TemplateExpression,
    raw: boolean,
    location: TemplateLocation,
  ): void {
    const chain: Extract<TemplateExpression, { type: 'pipe' }>[] = [];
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
        : printTemplate([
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
        throw new TemplateRenderError(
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
    location: TemplateLocation,
    path?: string,
  ): void {
    if (value === undefined || value === null) {
      return;
    }
    const safe = value instanceof TemplateSafeHtml;
    const text = templateValueToString(value);
    switch (this.mode) {
      case 'none':
        this.write(text, location);
        return;
      case 'text':
        this.write(raw ? text : cleanPlainText(text), location);
        return;
      case 'markdown':
        this.write(raw || safe ? text : escapeMarkdown(text), location);
        return;
      case 'url':
        this.write(raw ? text : encodeURIComponent(text), location);
        return;
      case 'attr':
        this.write(raw ? text : escapeAttribute(text), location);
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
    location: TemplateLocation,
    path?: string,
  ): void {
    const tracker = this.tracker as TemplateHtmlTracker;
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
        this.write(escapeHtml(text), location);
        return;
      case 'script':
        refuse('unsafe-context', 'A value inside a <script> was left out');
        return;
      case 'style':
        if (isSafeCssValue(text)) {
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
          if (!isSafeCssValue(value)) {
            refuse(
              'unsafe-css',
              'A style value with characters that could add declarations was left out',
            );
            return;
          }
        } else if (TEMPLATE_URL_ATTRIBUTES.includes(name)) {
          const image =
            IMAGE_ATTRIBUTES.includes(name) &&
            (name !== 'src' || IMAGE_TAGS.includes(context.tag));
          if (context.atStart) {
            const allowed = image
              ? isSafeImageUrl(value, this.options.imagePolicy)
              : isSafeUrl(value, this.options.urlPolicy);
            if (!allowed && value.trim() !== '') {
              refuse(
                image ? 'blocked-image' : 'blocked-url',
                `${image ? 'An image' : 'A link'} with a URL the policy does not allow was replaced`,
              );
              value = TEMPLATE_BLOCKED_URL;
            }
          } else if (!tracker.attributeValueHasUrlStart()) {
            // The scheme is not settled yet: encode, so data cannot finish writing one.
            value = encodeURIComponent(value);
          }
        }
        tracker.wroteValue(value);
        this.write(escapeAttribute(value, quoted), location);
        return;
      }
    }
  }
}

function toAst(template: string | TemplateAst): TemplateAst {
  return typeof template === 'string' ? parseTemplate(template) : template;
}

/** Renders a template and reports the missing variables and the values refused for safety. */
export function renderTemplateDetailed(
  template: string | TemplateAst,
  data: unknown,
  options: TemplateRenderOptions = {},
): TemplateRenderResult {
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
 * Renders a template (source or parsed) with data. Throws a `TemplateSyntaxError` for a template
 * that does not parse, and a `TemplateRenderError` for an unknown formatter or partial, a missing
 * variable under `missing: 'error'`, or a limit reached.
 */
export function renderTemplate(
  template: string | TemplateAst,
  data: unknown,
  options: TemplateRenderOptions = {},
): string {
  return renderTemplateDetailed(template, data, options).output;
}
