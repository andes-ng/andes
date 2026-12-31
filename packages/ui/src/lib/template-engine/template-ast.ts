/*
 * The syntax tree of a template. It is plain data (no classes, no functions), so it can be stored,
 * sent to a worker or a server, edited by a visual editor and printed back to source with
 * `printTemplate`.
 */

/** A place in the source: `offset` counts UTF-16 units from 0, `line` and `column` from 1. */
export interface TemplatePosition {
  offset: number;
  line: number;
  column: number;
}

/** The span a node or an issue covers, `end` exclusive. */
export interface TemplateLocation {
  start: TemplatePosition;
  end: TemplatePosition;
}

/** Whitespace control: `{{~ x }}` trims the text before the tag, `{{ x ~}}` the text after it. */
export interface TemplateTrim {
  before: boolean;
  after: boolean;
}

/* ---------------------------------------------------------------------------------- expressions */

/** One step of a path: `.name`, `[0]`, `['key']`, or the same with `?.`. */
export interface TemplatePathSegment {
  key: string | number;
  /** Written with `?.`: the value may be missing without it counting as a missing variable. */
  optional: boolean;
  /** Written in brackets (`[0]`, `['first name']`) rather than with a dot. */
  computed: boolean;
}

/**
 * A variable: `user.name`, `items[0].price`, `this`, `@index`, `@root.company`. `root` is the first
 * name; `@` names are the loop and scope helpers.
 */
export interface TemplatePathExpression {
  type: 'path';
  root: string;
  segments: TemplatePathSegment[];
  loc: TemplateLocation;
}

export interface TemplateLiteralExpression {
  type: 'literal';
  value: string | number | boolean | null;
  loc: TemplateLocation;
}

/** `!x` or `not x`. */
export interface TemplateNotExpression {
  type: 'not';
  argument: TemplateExpression;
  /** Written as the word `not` rather than `!`. */
  word: boolean;
  loc: TemplateLocation;
}

export type TemplateComparisonOperator = '==' | '!=' | '<' | '<=' | '>' | '>=';
export type TemplateLogicalOperator = '&&' | '||' | '??';

/** `a == b`, `a < b`, `a && b`, `a or b`, `a ?? 'fallback'`. */
export interface TemplateBinaryExpression {
  type: 'binary';
  operator: TemplateComparisonOperator | TemplateLogicalOperator;
  left: TemplateExpression;
  right: TemplateExpression;
  /** Written as the word `and` / `or` rather than `&&` / `||`. */
  word: boolean;
  loc: TemplateLocation;
}

/** `input | name:arg1:arg2`: a formatter applied to the value on its left. */
export interface TemplatePipeExpression {
  type: 'pipe';
  input: TemplateExpression;
  formatter: string;
  args: TemplateExpression[];
  loc: TemplateLocation;
}

export type TemplateExpression =
  | TemplatePathExpression
  | TemplateLiteralExpression
  | TemplateNotExpression
  | TemplateBinaryExpression
  | TemplatePipeExpression;

/* ---------------------------------------------------------------------------------------- nodes */

/**
 * Literal text. `raw` is the text exactly as written (what `printTemplate` writes back); `value` is
 * what renders: `\{{` unescaped, and whitespace removed by `~` and by block tags that stand alone
 * on their line.
 */
export interface TemplateTextNode {
  type: 'text';
  value: string;
  raw: string;
  loc: TemplateLocation;
}

/** `{{ expression }}`, escaped for the output; `{{{ expression }}}` (`raw`) is written as is. */
export interface TemplateOutputNode {
  type: 'output';
  expression: TemplateExpression;
  raw: boolean;
  trim: TemplateTrim;
  loc: TemplateLocation;
}

/** `{{! note }}` or `{{!-- note --}}`: never rendered. */
export interface TemplateCommentNode {
  type: 'comment';
  value: string;
  /** Written with dashes, which lets the note contain `}}`. */
  block: boolean;
  trim: TemplateTrim;
  loc: TemplateLocation;
}

/** One `{{#if}}` / `{{else if}}` arm. */
export interface TemplateIfBranch {
  condition: TemplateExpression;
  body: TemplateNode[];
  trim: TemplateTrim;
  /** The span of the opening tag of this arm. */
  loc: TemplateLocation;
}

/** The `{{else}}` arm of a block. */
export interface TemplateElseBranch {
  body: TemplateNode[];
  trim: TemplateTrim;
  loc: TemplateLocation;
}

/** `{{#if}}…{{else if}}…{{else}}…{{/if}}`; `{{#unless x}}` is an `if` with `unless: true`. */
export interface TemplateIfNode {
  type: 'if';
  unless: boolean;
  branches: TemplateIfBranch[];
  alternate: TemplateElseBranch | null;
  closeTrim: TemplateTrim;
  loc: TemplateLocation;
}

/** `{{#each items as item, index}}…{{else}}shown when empty{{/each}}`. */
export interface TemplateEachNode {
  type: 'each';
  iterable: TemplateExpression;
  item: string | null;
  index: string | null;
  body: TemplateNode[];
  alternate: TemplateElseBranch | null;
  openTrim: TemplateTrim;
  closeTrim: TemplateTrim;
  loc: TemplateLocation;
}

/** `{{#with customer as c}}…{{else}}shown when missing{{/with}}`. */
export interface TemplateWithNode {
  type: 'with';
  value: TemplateExpression;
  alias: string | null;
  body: TemplateNode[];
  alternate: TemplateElseBranch | null;
  openTrim: TemplateTrim;
  closeTrim: TemplateTrim;
  loc: TemplateLocation;
}

/** `{{> footer}}` or `{{> card product}}`: another template from the partials registry. */
export interface TemplatePartialNode {
  type: 'partial';
  name: string;
  context: TemplateExpression | null;
  trim: TemplateTrim;
  loc: TemplateLocation;
}

export type TemplateNode =
  | TemplateTextNode
  | TemplateOutputNode
  | TemplateCommentNode
  | TemplateIfNode
  | TemplateEachNode
  | TemplateWithNode
  | TemplatePartialNode;

export type TemplateIssueSeverity = 'error' | 'warning' | 'info';

/** A problem found while parsing, validating or rendering, with the span it points at. */
export interface TemplateIssue {
  severity: TemplateIssueSeverity;
  /** A stable identifier, e.g. `unclosed-block`, `unknown-variable`, `formatter-type`. */
  code: string;
  message: string;
  start: TemplatePosition;
  end: TemplatePosition;
  /** The variable the issue is about, when there is one. */
  path?: string | undefined;
}

/** A parsed template: the nodes, the source they came from and the syntax errors found. */
export interface TemplateAst {
  type: 'template';
  body: TemplateNode[];
  source: string;
  errors: TemplateIssue[];
}
