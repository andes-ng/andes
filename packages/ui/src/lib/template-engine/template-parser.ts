import type {
  AndesTemplateAst,
  AndesTemplateComparisonOperator,
  AndesTemplateElseBranch,
  AndesTemplateExpression,
  AndesTemplateIfBranch,
  AndesTemplateSourceIssue,
  AndesTemplateLocation,
  AndesTemplateNode,
  AndesTemplatePathSegment,
  AndesTemplateTextNode,
  AndesTemplateTrim,
} from './template-ast';
import {
  AndesTemplateLineMap,
  AndesTemplateSyntaxError,
} from './template-errors';
import { present } from './present';

/*
 * A hand-written scanner and recursive-descent parser: no regular expressions built at run time,
 * no `eval`, no `new Function`. Every error carries the exact span it is about.
 */

export interface AndesTemplateParseOptions {
  /**
   * Return the tree and its `errors` instead of throwing an `AndesTemplateSyntaxError`. A tag that does
   * not parse is kept as text, so an editor can still show (and print back) everything typed.
   */
  tolerant?: boolean | undefined;
  /**
   * Remove the line a block tag (`{{#if}}`, `{{else}}`, `{{/each}}`, a comment) stands alone on,
   * so a plain-text template does not fill with blank lines. On by default.
   */
  standaloneLines?: boolean | undefined;
}

/** Names a path may never step through: they reach an object's prototype. */
export const ANDES_TEMPLATE_FORBIDDEN_KEYS: readonly string[] = [
  '__proto__',
  'constructor',
  'prototype',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
];

/** Words with a meaning inside a tag, so they cannot be variable names. */
export const ANDES_TEMPLATE_KEYWORDS: readonly string[] = [
  'true',
  'false',
  'null',
  'and',
  'or',
  'not',
  'as',
];

const BLOCKS = ['if', 'unless', 'each', 'with'] as const;
type BlockName = (typeof BLOCKS)[number];

class ParseFail {
  constructor(
    readonly message: string,
    readonly start: number,
    readonly end: number,
    readonly code = 'syntax',
  ) {}
}

/* ------------------------------------------------------------------------------- expression lexer */

type TokenType = 'ident' | 'at' | 'number' | 'string' | 'punct' | 'eof';

interface Token {
  type: TokenType;
  text: string;
  value: string | number;
  start: number;
  end: number;
}

const PUNCTUATION = [
  '===',
  '!==',
  '==',
  '!=',
  '<=',
  '>=',
  '&&',
  '||',
  '??',
  '?.',
  '.',
  '[',
  ']',
  '(',
  ')',
  '|',
  ':',
  ',',
  '<',
  '>',
  '!',
  '-',
];

function isIdentStart(code: number): boolean {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36 ||
    code > 127
  );
}

function isIdentPart(code: number): boolean {
  return isIdentStart(code) || (code >= 48 && code <= 57);
}

function isDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

function isSpace(code: number): boolean {
  return code === 32 || code === 9 || code === 10 || code === 13 || code === 12;
}

function tokenize(source: string, from: number, to: number): Token[] {
  const tokens: Token[] = [];
  let i = from;
  while (i < to) {
    const code = source.charCodeAt(i);
    if (isSpace(code)) {
      i++;
      continue;
    }
    const start = i;
    if (isIdentStart(code) || code === 64 /* @ */) {
      i++;
      while (i < to && isIdentPart(source.charCodeAt(i))) {
        i++;
      }
      const text = source.slice(start, i);
      if (code === 64 && text.length === 1) {
        throw new ParseFail('Expected a name after "@"', start, i);
      }
      tokens.push({
        type: code === 64 ? 'at' : 'ident',
        text,
        value: text,
        start,
        end: i,
      });
      continue;
    }
    if (isDigit(code)) {
      while (i < to && isDigit(source.charCodeAt(i))) {
        i++;
      }
      if (
        source.charCodeAt(i) === 46 &&
        i + 1 < to &&
        isDigit(source.charCodeAt(i + 1))
      ) {
        i++;
        while (i < to && isDigit(source.charCodeAt(i))) {
          i++;
        }
      }
      const text = source.slice(start, i);
      tokens.push({ type: 'number', text, value: Number(text), start, end: i });
      continue;
    }
    if (code === 39 || code === 34) {
      const quote = source[i];
      let value = '';
      i++;
      let closed = false;
      while (i < to) {
        const ch = source[i];
        if (ch === '\\' && i + 1 < to) {
          const next = source[i + 1];
          value += next === 'n' ? '\n' : next === 't' ? '\t' : next;
          i += 2;
          continue;
        }
        if (ch === quote) {
          closed = true;
          i++;
          break;
        }
        value += ch;
        i++;
      }
      if (!closed) {
        throw new ParseFail('Unterminated string', start, to);
      }
      tokens.push({
        type: 'string',
        text: source.slice(start, i),
        value,
        start,
        end: i,
      });
      continue;
    }
    const punct = PUNCTUATION.find((p) => source.startsWith(p, i));
    if (!punct || i + punct.length > to) {
      throw new ParseFail(`Unexpected character "${source[i]}"`, i, i + 1);
    }
    i += punct.length;
    tokens.push({ type: 'punct', text: punct, value: punct, start, end: i });
  }
  tokens.push({ type: 'eof', text: '', value: '', start: to, end: to });
  return tokens;
}

/* ------------------------------------------------------------------------------ expression parser */

/** The comparison each spelling stands for. */
const COMPARISONS: Record<string, AndesTemplateComparisonOperator> = {
  '==': '==',
  '===': '==',
  '!=': '!=',
  '!==': '!=',
  '<': '<',
  '<=': '<=',
  '>': '>',
  '>=': '>=',
};

class ExpressionParser {
  private index = 0;
  private readonly tokens: Token[];

  constructor(
    private readonly lines: AndesTemplateLineMap,
    source: string,
    from: number,
    to: number,
  ) {
    this.tokens = tokenize(source, from, to);
  }

  get peek(): Token {
    return present(this.tokens[this.index]);
  }

  atEnd(): boolean {
    return this.peek.type === 'eof';
  }

  next(): Token {
    const token = present(this.tokens[this.index]);
    if (token.type !== 'eof') {
      this.index++;
    }
    return token;
  }

  isPunct(text: string): boolean {
    return this.peek.type === 'punct' && this.peek.text === text;
  }

  isWord(text: string): boolean {
    return this.peek.type === 'ident' && this.peek.text === text;
  }

  fail(message: string, token = this.peek): never {
    throw new ParseFail(
      message,
      token.start,
      Math.max(token.end, token.start + 1),
    );
  }

  describe(token: Token): string {
    return token.type === 'eof' ? 'the end of the tag' : `"${token.text}"`;
  }

  loc(start: number, end: number): AndesTemplateLocation {
    return this.lines.location(start, end);
  }

  expectEnd(): void {
    if (!this.atEnd()) {
      this.fail(`Unexpected ${this.describe(this.peek)}`);
    }
  }

  /** `identifier`, refusing the words that mean something in a tag. */
  name(what: string): Token {
    const token = this.peek;
    if (
      token.type !== 'ident' ||
      ANDES_TEMPLATE_KEYWORDS.includes(token.text)
    ) {
      this.fail(`Expected ${what}, found ${this.describe(token)}`);
    }
    if (ANDES_TEMPLATE_FORBIDDEN_KEYS.includes(token.text)) {
      this.fail(`"${token.text}" cannot be used as a name`);
    }
    return this.next();
  }

  pipeline(): AndesTemplateExpression {
    let expression = this.or();
    while (this.isPunct('|')) {
      this.next();
      const name = this.peek;
      if (name.type !== 'ident') {
        this.fail(
          `Expected a formatter name after "|", found ${this.describe(name)}`,
        );
      }
      this.next();
      const args: AndesTemplateExpression[] = [];
      if (this.isPunct(':')) {
        this.next();
        args.push(this.argument(name.text));
        while (this.isPunct(':') || this.isPunct(',')) {
          this.next();
          args.push(this.argument(name.text));
        }
      }
      const end = args.length
        ? present(args[args.length - 1]).loc.end.offset
        : name.end;
      expression = {
        type: 'pipe',
        input: expression,
        formatter: name.text,
        args,
        loc: this.loc(expression.loc.start.offset, end),
      };
    }
    return expression;
  }

  argument(formatter: string): AndesTemplateExpression {
    if (this.atEnd() || this.isPunct('|')) {
      this.fail(`Expected an argument for "${formatter}"`);
    }
    return this.coalesce();
  }

  or(): AndesTemplateExpression {
    let left = this.and();
    while (this.isPunct('||') || this.isWord('or')) {
      const word = this.next().type === 'ident';
      const right = this.and();
      left = this.binary('||', left, right, word);
    }
    return left;
  }

  and(): AndesTemplateExpression {
    let left = this.not();
    while (this.isPunct('&&') || this.isWord('and')) {
      const word = this.next().type === 'ident';
      const right = this.not();
      left = this.binary('&&', left, right, word);
    }
    return left;
  }

  not(): AndesTemplateExpression {
    if (this.isPunct('!') || this.isWord('not')) {
      const token = this.next();
      const argument = this.not();
      return {
        type: 'not',
        argument,
        word: token.type === 'ident',
        loc: this.loc(token.start, argument.loc.end.offset),
      };
    }
    return this.comparison();
  }

  comparison(): AndesTemplateExpression {
    const left = this.coalesce();
    const token = this.peek;
    if (token.type === 'punct') {
      const operator = COMPARISONS[token.text];
      if (operator) {
        this.next();
        const right = this.coalesce();
        return this.binary(operator, left, right, false);
      }
    }
    return left;
  }

  coalesce(): AndesTemplateExpression {
    let left = this.primary();
    while (this.isPunct('??')) {
      this.next();
      const right = this.primary();
      left = this.binary('??', left, right, false);
    }
    return left;
  }

  binary(
    operator: AndesTemplateComparisonOperator | '&&' | '||' | '??',
    left: AndesTemplateExpression,
    right: AndesTemplateExpression,
    word: boolean,
  ): AndesTemplateExpression {
    return {
      type: 'binary',
      operator,
      left,
      right,
      word,
      loc: this.loc(left.loc.start.offset, right.loc.end.offset),
    };
  }

  primary(): AndesTemplateExpression {
    const token = this.peek;
    if (token.type === 'punct' && token.text === '(') {
      this.next();
      if (this.isPunct(')')) {
        this.fail('Expected an expression inside "()"');
      }
      const inner = this.pipeline();
      if (!this.isPunct(')')) {
        this.fail(`Expected ")", found ${this.describe(this.peek)}`);
      }
      this.next();
      return inner;
    }
    if (token.type === 'string' || token.type === 'number') {
      this.next();
      return {
        type: 'literal',
        value: token.value,
        loc: this.loc(token.start, token.end),
      };
    }
    if (token.type === 'punct' && token.text === '-') {
      this.next();
      const number = this.peek;
      if (number.type !== 'number' || number.start !== token.end) {
        this.fail('Expected a number after "-"', number);
      }
      this.next();
      return {
        type: 'literal',
        value: -(number.value as number),
        loc: this.loc(token.start, number.end),
      };
    }
    if (token.type === 'ident') {
      if (token.text === 'true' || token.text === 'false') {
        this.next();
        return {
          type: 'literal',
          value: token.text === 'true',
          loc: this.loc(token.start, token.end),
        };
      }
      if (token.text === 'null') {
        this.next();
        return {
          type: 'literal',
          value: null,
          loc: this.loc(token.start, token.end),
        };
      }
      if (ANDES_TEMPLATE_KEYWORDS.includes(token.text)) {
        this.fail(`Unexpected "${token.text}"`);
      }
      return this.path();
    }
    if (token.type === 'at') {
      return this.path();
    }
    this.fail(
      token.type === 'eof'
        ? 'Expected an expression'
        : `Unexpected ${this.describe(token)}`,
    );
  }

  path(): AndesTemplateExpression {
    const head = this.next();
    if (ANDES_TEMPLATE_FORBIDDEN_KEYS.includes(head.text)) {
      throw new ParseFail(
        `"${head.text}" cannot be used in a path`,
        head.start,
        head.end,
        'forbidden-key',
      );
    }
    const segments: AndesTemplatePathSegment[] = [];
    let end = head.end;
    for (;;) {
      let optional = false;
      if (this.isPunct('?.')) {
        optional = true;
        this.next();
        if (this.isPunct('[')) {
          end = this.bracket(segments, true);
          continue;
        }
      } else if (this.isPunct('.')) {
        this.next();
      } else if (this.isPunct('[')) {
        end = this.bracket(segments, false);
        continue;
      } else {
        break;
      }
      const key = this.peek;
      if (key.type === 'ident') {
        this.checkKey(key.text, key);
        segments.push({ key: key.text, optional, computed: false });
      } else if (key.type === 'number' && Number.isInteger(key.value)) {
        segments.push({ key: key.value as number, optional, computed: false });
      } else {
        this.fail(`Expected a property name, found ${this.describe(key)}`);
      }
      this.next();
      end = key.end;
    }
    return {
      type: 'path',
      root: head.text,
      segments,
      loc: this.loc(head.start, end),
    };
  }

  bracket(segments: AndesTemplatePathSegment[], optional: boolean): number {
    this.next();
    const key = this.peek;
    let value: string | number;
    if (key.type === 'number' && Number.isInteger(key.value)) {
      value = key.value as number;
    } else if (key.type === 'string') {
      value = key.value as string;
      this.checkKey(value, key);
    } else if (
      key.type === 'punct' &&
      key.text === '-' &&
      present(this.tokens[this.index + 1]).type === 'number'
    ) {
      this.next();
      value = -(this.peek.value as number);
    } else {
      this.fail(
        `Expected a number or a quoted name inside "[]", found ${this.describe(key)}`,
      );
    }
    this.next();
    if (!this.isPunct(']')) {
      this.fail(`Expected "]", found ${this.describe(this.peek)}`);
    }
    const close = this.next();
    segments.push({ key: value, optional, computed: true });
    return close.end;
  }

  checkKey(key: string, token: Token): void {
    if (ANDES_TEMPLATE_FORBIDDEN_KEYS.includes(key)) {
      throw new ParseFail(
        `"${key}" cannot be used in a path`,
        token.start,
        token.end,
        'forbidden-key',
      );
    }
  }
}

/** Parses one expression on its own, e.g. what a visual editor puts in a chip. */
export function andesParseTemplateExpression(
  source: string,
): AndesTemplateExpression {
  const lines = new AndesTemplateLineMap(source);
  try {
    const parser = new ExpressionParser(lines, source, 0, source.length);
    const expression = parser.pipeline();
    parser.expectEnd();
    return expression;
  } catch (error) {
    if (error instanceof ParseFail) {
      throw new AndesTemplateSyntaxError([
        {
          severity: 'error',
          code: error.code,
          message: error.message,
          start: lines.position(error.start),
          end: lines.position(error.end),
        },
      ]);
    }
    throw error;
  }
}

/* -------------------------------------------------------------------------------- template lexer */

type TagKind = 'output' | 'comment' | 'open' | 'close' | 'else' | 'partial';

interface TextToken {
  kind: 'text';
  start: number;
  end: number;
  raw: string;
  value: string;
}

interface TagToken {
  kind: 'tag';
  tag: TagKind;
  start: number;
  end: number;
  trim: AndesTemplateTrim;
  raw?: boolean | undefined;
  block?: BlockName | undefined;
  expression?: AndesTemplateExpression | null | undefined;
  item?: string | null | undefined;
  index?: string | null | undefined;
  partial?: string | undefined;
  comment?: string | undefined;
  dashed?: boolean | undefined;
}

type LexToken = TextToken | TagToken;

/** The offset of `closer` after `from`, skipping quoted strings; -1 when it is never found. */
function findClose(source: string, from: number, closer: string): number {
  let i = from;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      i++;
      while (i < source.length && source[i] !== ch) {
        if (source[i] === '\\') {
          i++;
        }
        if (source[i] === '\n') {
          break;
        }
        i++;
      }
      if (source[i] === ch) {
        i++;
      }
      continue;
    }
    if (source.startsWith(closer, i)) {
      return i;
    }
    i++;
  }
  return -1;
}

function unescapeText(raw: string): string {
  return raw.split('\\{{').join('{{');
}

class TemplateParser {
  readonly errors: AndesTemplateSourceIssue[] = [];
  readonly lines: AndesTemplateLineMap;

  constructor(
    readonly source: string,
    readonly options: AndesTemplateParseOptions,
  ) {
    this.lines = new AndesTemplateLineMap(source);
  }

  error(message: string, start: number, end: number, code = 'syntax'): void {
    this.errors.push({
      severity: 'error',
      code,
      message,
      start: this.lines.position(start),
      end: this.lines.position(Math.max(end, start)),
    });
  }

  lex(): LexToken[] {
    const { source } = this;
    const tokens: LexToken[] = [];
    let textStart = 0;
    let i = 0;
    const pushText = (end: number) => {
      if (end > textStart) {
        const raw = source.slice(textStart, end);
        tokens.push({
          kind: 'text',
          start: textStart,
          end,
          raw,
          value: unescapeText(raw),
        });
      }
    };
    for (;;) {
      const open = source.indexOf('{{', i);
      if (open < 0) {
        break;
      }
      if (open > 0 && source[open - 1] === '\\') {
        i = open + 2;
        continue;
      }
      const token = this.lexTag(open);
      if (!token) {
        // Unclosed tag: the rest is text, and the error points at the opening braces.
        break;
      }
      pushText(open);
      tokens.push(token);
      textStart = token.end;
      i = token.end;
    }
    textStart = Math.min(textStart, source.length);
    pushText(source.length);
    return tokens;
  }

  lexTag(open: number): TagToken | TextToken | null {
    const { source } = this;
    let pos = open + 2;
    const trimBefore = source[pos] === '~';
    if (trimBefore) {
      pos++;
    }
    // Comments: {{! note }} and {{!-- note with }} inside --}}
    if (source[pos] === '!') {
      const dashed = source.startsWith('--', pos + 1);
      const bodyStart = dashed ? pos + 3 : pos + 1;
      let close = -1;
      let closeEnd = -1;
      let trimAfter = false;
      if (dashed) {
        const plain = source.indexOf('--}}', bodyStart);
        const tilde = source.indexOf('--~}}', bodyStart);
        if (tilde >= 0 && (plain < 0 || tilde < plain)) {
          close = tilde;
          closeEnd = tilde + 5;
          trimAfter = true;
        } else if (plain >= 0) {
          close = plain;
          closeEnd = plain + 4;
        }
      } else {
        const at = source.indexOf('}}', bodyStart);
        if (at >= 0) {
          trimAfter = at - 1 >= bodyStart && source[at - 1] === '~';
          close = trimAfter ? at - 1 : at;
          closeEnd = at + 2;
        }
      }
      if (close < 0) {
        this.error(
          dashed
            ? 'Unclosed comment: expected "--}}"'
            : 'Unclosed comment: expected "}}"',
          open,
          Math.min(open + 5, source.length),
          'unclosed-tag',
        );
        return null;
      }
      return {
        kind: 'tag',
        tag: 'comment',
        start: open,
        end: closeEnd,
        trim: { before: trimBefore, after: trimAfter },
        comment: source.slice(bodyStart, close),
        dashed,
      };
    }
    const triple = !trimBefore && source[pos] === '{';
    if (triple) {
      pos++;
    }
    const closer = triple ? '}}}' : '}}';
    let close = findClose(source, pos, closer);
    if (close < 0) {
      // A quote never closed: end the tag at the first closer, so the expression reports the string.
      close = source.indexOf(closer, pos);
    }
    if (close < 0) {
      this.error(
        `Unclosed tag: expected "${closer}"`,
        open,
        open + 2 + (triple ? 1 : 0),
        'unclosed-tag',
      );
      return null;
    }
    const end = close + closer.length;
    let innerEnd = close;
    let trimAfter = false;
    if (!triple && source[close - 1] === '~' && close - 1 >= pos) {
      trimAfter = true;
      innerEnd = close - 1;
    }
    const trim = { before: trimBefore, after: trimAfter };
    try {
      return this.classify(open, end, pos, innerEnd, triple, trim);
    } catch (error) {
      if (!(error instanceof ParseFail)) {
        throw error;
      }
      this.error(error.message, error.start, error.end, error.code);
      const raw = source.slice(open, end);
      return { kind: 'text', start: open, end, raw, value: raw };
    }
  }

  classify(
    start: number,
    end: number,
    innerStart: number,
    innerEnd: number,
    triple: boolean,
    trim: AndesTemplateTrim,
  ): TagToken {
    const { source } = this;
    let p = innerStart;
    while (p < innerEnd && isSpace(source.charCodeAt(p))) {
      p++;
    }
    const base = { kind: 'tag' as const, start, end, trim };
    const expression = (from: number): AndesTemplateExpression => {
      const parser = new ExpressionParser(this.lines, source, from, innerEnd);
      const value = parser.pipeline();
      parser.expectEnd();
      return value;
    };
    if (triple) {
      return { ...base, tag: 'output', raw: true, expression: expression(p) };
    }
    const ch = source[p];
    if (p >= innerEnd) {
      throw new ParseFail('Empty tag', start, end);
    }
    if (ch === '&') {
      return {
        ...base,
        tag: 'output',
        raw: true,
        expression: expression(p + 1),
      };
    }
    if (ch === '#' || ch === '/') {
      let q = p + 1;
      while (q < innerEnd && isIdentPart(source.charCodeAt(q))) {
        q++;
      }
      const word = source.slice(p + 1, q);
      if (!(BLOCKS as readonly string[]).includes(word)) {
        throw new ParseFail(
          word
            ? `Unknown block "${ch}${word}"; use #if, #unless, #each or #with`
            : `Expected a block name after "${ch}"`,
          p,
          Math.max(q, p + 1),
          'unknown-block',
        );
      }
      const block = word as BlockName;
      if (ch === '/') {
        const parser = new ExpressionParser(this.lines, source, q, innerEnd);
        parser.expectEnd();
        return { ...base, tag: 'close', block };
      }
      const parser = new ExpressionParser(this.lines, source, q, innerEnd);
      if (parser.atEnd()) {
        parser.fail(`"#${block}" needs an expression`);
      }
      const value = parser.pipeline();
      let item: string | null = null;
      let index: string | null = null;
      if (parser.isWord('as')) {
        const as = parser.next();
        if (block !== 'each' && block !== 'with') {
          parser.fail(`"as" is only allowed in #each and #with`, as);
        }
        item = parser.name('a name after "as"').text;
        if (parser.isPunct(',')) {
          if (block !== 'each') {
            parser.fail('Only #each takes a second name (the index)');
          }
          parser.next();
          index = parser.name('an index name').text;
        }
      }
      parser.expectEnd();
      return { ...base, tag: 'open', block, expression: value, item, index };
    }
    if (ch === '>') {
      let q = p + 1;
      while (q < innerEnd && isSpace(source.charCodeAt(q))) {
        q++;
      }
      const nameStart = q;
      while (q < innerEnd && !isSpace(source.charCodeAt(q))) {
        q++;
      }
      const name = source.slice(nameStart, q);
      if (!name) {
        throw new ParseFail('Expected a partial name after ">"', p, p + 1);
      }
      for (const c of name) {
        const code = c.charCodeAt(0);
        if (!(isIdentPart(code) || c === '-' || c === '/' || c === '.')) {
          throw new ParseFail(
            `Invalid character "${c}" in the partial name`,
            nameStart,
            q,
          );
        }
      }
      const parser = new ExpressionParser(this.lines, source, q, innerEnd);
      const context = parser.atEnd() ? null : parser.pipeline();
      parser.expectEnd();
      return { ...base, tag: 'partial', partial: name, expression: context };
    }
    if (
      source.startsWith('else', p) &&
      (p + 4 >= innerEnd || isSpace(source.charCodeAt(p + 4)))
    ) {
      const parser = new ExpressionParser(this.lines, source, p + 4, innerEnd);
      if (parser.atEnd()) {
        return { ...base, tag: 'else', expression: null };
      }
      if (!parser.isWord('if')) {
        parser.fail(
          `Expected "if" or the end of the tag after "else", found ${parser.describe(parser.peek)}`,
        );
      }
      parser.next();
      if (parser.atEnd()) {
        parser.fail('"else if" needs a condition');
      }
      const condition = parser.pipeline();
      parser.expectEnd();
      return { ...base, tag: 'else', expression: condition };
    }
    return { ...base, tag: 'output', raw: false, expression: expression(p) };
  }

  /** Applies `~` and the stand-alone line rule to the `value` of the text tokens. */
  whitespace(tokens: LexToken[]): void {
    const standalone = this.options.standaloneLines !== false;
    for (let i = 0; i < tokens.length; i++) {
      const token = present(tokens[i]);
      if (token.kind !== 'tag') {
        continue;
      }
      const prev = tokens[i - 1];
      const next = tokens[i + 1];
      if (token.trim.before && prev?.kind === 'text') {
        prev.value = prev.value.trimEnd();
      }
      if (token.trim.after && next?.kind === 'text') {
        next.value = next.value.trimStart();
      }
      if (!standalone || token.tag === 'output' || token.tag === 'partial') {
        continue;
      }
      const before =
        prev === undefined ? '' : prev.kind === 'text' ? prev.value : null;
      const after =
        next === undefined ? '' : next.kind === 'text' ? next.value : null;
      if (before === null || after === null) {
        continue;
      }
      const lineStart = before.lastIndexOf('\n');
      const lead = before.slice(lineStart + 1);
      const startsLine =
        lineStart >= 0 || i === 0 || (i === 1 && prev?.kind === 'text');
      if (!startsLine || !/^[ \t]*$/.test(lead)) {
        continue;
      }
      const lineEnd = after.indexOf('\n');
      const tail = lineEnd < 0 ? after : after.slice(0, lineEnd);
      const endsLine =
        lineEnd >= 0 || i === tokens.length - 1 || i + 1 === tokens.length - 1;
      if (!endsLine || !/^[ \t\r]*$/.test(tail)) {
        continue;
      }
      if (prev?.kind === 'text') {
        prev.value = before.slice(0, lineStart + 1);
      }
      if (next?.kind === 'text') {
        next.value = lineEnd < 0 ? '' : after.slice(lineEnd + 1);
      }
    }
  }

  parse(): AndesTemplateAst {
    const tokens = this.lex();
    this.whitespace(tokens);

    interface Frame {
      token: TagToken;
      node: AndesTemplateNode;
      body: AndesTemplateNode[];
      sawElse: boolean;
    }
    const root: AndesTemplateNode[] = [];
    const stack: Frame[] = [];
    const body = () =>
      stack.length ? present(stack[stack.length - 1]).body : root;
    const loc = (start: number, end: number) => this.lines.location(start, end);

    const closeFrame = (frame: Frame, end: number) => {
      frame.node.loc = loc(frame.token.start, end);
    };

    for (const token of tokens) {
      if (token.kind === 'text') {
        const node: AndesTemplateTextNode = {
          type: 'text',
          value: token.value,
          raw: token.raw,
          loc: loc(token.start, token.end),
        };
        const target = body();
        const last = target[target.length - 1];
        if (last?.type === 'text') {
          last.value += node.value;
          last.raw += node.raw;
          last.loc = { start: last.loc.start, end: node.loc.end };
        } else {
          target.push(node);
        }
        continue;
      }
      const tagLoc = loc(token.start, token.end);
      switch (token.tag) {
        case 'output':
          body().push({
            type: 'output',
            expression: token.expression as AndesTemplateExpression,
            raw: token.raw === true,
            trim: token.trim,
            loc: tagLoc,
          });
          break;
        case 'comment':
          body().push({
            type: 'comment',
            value: token.comment ?? '',
            block: token.dashed === true,
            trim: token.trim,
            loc: tagLoc,
          });
          break;
        case 'partial':
          body().push({
            type: 'partial',
            name: token.partial ?? '',
            context: token.expression ?? null,
            trim: token.trim,
            loc: tagLoc,
          });
          break;
        case 'open': {
          const expression = token.expression as AndesTemplateExpression;
          let node: AndesTemplateNode;
          let inner: AndesTemplateNode[];
          if (token.block === 'if' || token.block === 'unless') {
            const branch: AndesTemplateIfBranch = {
              condition: expression,
              body: [],
              trim: token.trim,
              loc: tagLoc,
            };
            inner = branch.body;
            node = {
              type: 'if',
              unless: token.block === 'unless',
              branches: [branch],
              alternate: null,
              closeTrim: { before: false, after: false },
              loc: tagLoc,
            };
          } else if (token.block === 'each') {
            inner = [];
            node = {
              type: 'each',
              iterable: expression,
              item: token.item ?? null,
              index: token.index ?? null,
              body: inner,
              alternate: null,
              openTrim: token.trim,
              closeTrim: { before: false, after: false },
              loc: tagLoc,
            };
          } else {
            inner = [];
            node = {
              type: 'with',
              value: expression,
              alias: token.item ?? null,
              body: inner,
              alternate: null,
              openTrim: token.trim,
              closeTrim: { before: false, after: false },
              loc: tagLoc,
            };
          }
          body().push(node);
          stack.push({ token, node, body: inner, sawElse: false });
          break;
        }
        case 'else': {
          const frame = stack[stack.length - 1];
          if (!frame) {
            this.error(
              '"{{else}}" outside a block',
              token.start,
              token.end,
              'stray-else',
            );
            break;
          }
          if (frame.sawElse) {
            this.error(
              token.expression
                ? '"{{else if}}" after "{{else}}": the else arm must come last'
                : 'A block can only have one "{{else}}"',
              token.start,
              token.end,
              'duplicate-else',
            );
            break;
          }
          const node = frame.node;
          if (token.expression) {
            if (node.type !== 'if' || node.unless) {
              this.error(
                `"{{else if}}" is only allowed in #if, not in #${frame.token.block}`,
                token.start,
                token.end,
                'misplaced-else-if',
              );
              break;
            }
            const branch: AndesTemplateIfBranch = {
              condition: token.expression,
              body: [],
              trim: token.trim,
              loc: tagLoc,
            };
            node.branches.push(branch);
            frame.body = branch.body;
          } else {
            const alternate: AndesTemplateElseBranch = {
              body: [],
              trim: token.trim,
              loc: tagLoc,
            };
            if (
              node.type === 'if' ||
              node.type === 'each' ||
              node.type === 'with'
            ) {
              node.alternate = alternate;
            }
            frame.body = alternate.body;
            frame.sawElse = true;
          }
          break;
        }
        case 'close': {
          const wanted = token.block;
          const match = stack.map((f) => f.token.block).lastIndexOf(wanted);
          if (match < 0) {
            const open = stack[stack.length - 1];
            this.error(
              open
                ? `Unexpected "{{/${wanted}}}": the open block is #${open.token.block} (${this.lines.position(open.token.start).line}:${this.lines.position(open.token.start).column})`
                : `"{{/${wanted}}}" closes a block that was never opened`,
              token.start,
              token.end,
              'unexpected-close',
            );
            break;
          }
          while (stack.length - 1 > match) {
            const inner = stack.pop() as Frame;
            this.error(
              `"{{#${inner.token.block}}}" is not closed before "{{/${wanted}}}"`,
              inner.token.start,
              inner.token.end,
              'unclosed-block',
            );
            closeFrame(inner, token.start);
          }
          const frame = stack.pop() as Frame;
          const node = frame.node;
          if (
            node.type === 'if' ||
            node.type === 'each' ||
            node.type === 'with'
          ) {
            node.closeTrim = token.trim;
          }
          closeFrame(frame, token.end);
          break;
        }
        default:
          break;
      }
    }
    while (stack.length) {
      const frame = stack.pop() as Frame;
      this.error(
        `"{{#${frame.token.block}}}" is never closed: add "{{/${frame.token.block}}}"`,
        frame.token.start,
        frame.token.end,
        'unclosed-block',
      );
      closeFrame(frame, this.source.length);
    }
    this.errors.sort((a, b) => a.start.offset - b.start.offset);
    return {
      type: 'template',
      body: root,
      source: this.source,
      errors: this.errors,
    };
  }
}

/**
 * Parses a template into its syntax tree. Throws an `AndesTemplateSyntaxError` listing every error, or,
 * with `tolerant: true`, returns the tree with the errors in `errors`.
 */
export function andesParseTemplate(
  source: string,
  options: AndesTemplateParseOptions = {},
): AndesTemplateAst {
  const ast = new TemplateParser(String(source), options).parse();
  if (ast.errors.length && !options.tolerant) {
    throw new AndesTemplateSyntaxError(ast.errors);
  }
  return ast;
}
