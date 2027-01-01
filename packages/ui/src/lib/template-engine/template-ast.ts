/*
 * The syntax tree of a template. It is plain data (no classes, no functions), so it can be stored,
 * sent to a worker or a server, edited by a visual editor and printed back to source with
 * `andesPrintTemplate`.
 */

/** A place in the source: `offset` counts UTF-16 units from 0, `line` and `column` from 1. */
export interface AndesTemplatePosition {
  offset: number;
  line: number;
  column: number;
}

/** The span a node or an issue covers, `end` exclusive. */
export interface AndesTemplateLocation {
  start: AndesTemplatePosition;
  end: AndesTemplatePosition;
}

/** Whitespace control: `{{~ x }}` trims the text before the tag, `{{ x ~}}` the text after it. */
export interface AndesTemplateTrim {
  before: boolean;
  after: boolean;
}

/* ---------------------------------------------------------------------------------- expressions */

/** One step of a path: `.name`, `[0]`, `['key']`, or the same with `?.`. */
export interface AndesTemplatePathSegment {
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
export interface AndesTemplatePathExpression {
  type: 'path';
  root: string;
  segments: AndesTemplatePathSegment[];
  loc: AndesTemplateLocation;
}

export interface AndesTemplateLiteralExpression {
  type: 'literal';
  value: string | number | boolean | null;
  loc: AndesTemplateLocation;
}

/** `!x` or `not x`. */
export interface AndesTemplateNotExpression {
  type: 'not';
  argument: AndesTemplateExpression;
  /** Written as the word `not` rather than `!`. */
  word: boolean;
  loc: AndesTemplateLocation;
}

export type AndesTemplateComparisonOperator =
  '==' | '!=' | '<' | '<=' | '>' | '>=';
export type AndesTemplateLogicalOperator = '&&' | '||' | '??';

/** `a == b`, `a < b`, `a && b`, `a or b`, `a ?? 'fallback'`. */
export interface AndesTemplateBinaryExpression {
  type: 'binary';
  operator: AndesTemplateComparisonOperator | AndesTemplateLogicalOperator;
  left: AndesTemplateExpression;
  right: AndesTemplateExpression;
  /** Written as the word `and` / `or` rather than `&&` / `||`. */
  word: boolean;
  loc: AndesTemplateLocation;
}

/** `input | name:arg1:arg2`: a formatter applied to the value on its left. */
export interface AndesTemplatePipeExpression {
  type: 'pipe';
  input: AndesTemplateExpression;
  formatter: string;
  args: AndesTemplateExpression[];
  loc: AndesTemplateLocation;
}

export type AndesTemplateExpression =
  | AndesTemplatePathExpression
  | AndesTemplateLiteralExpression
  | AndesTemplateNotExpression
  | AndesTemplateBinaryExpression
  | AndesTemplatePipeExpression;

/* ---------------------------------------------------------------------------------------- nodes */

/**
 * Literal text. `raw` is the text exactly as written (what `andesPrintTemplate` writes back); `value` is
 * what renders: `\{{` unescaped, and whitespace removed by `~` and by block tags that stand alone
 * on their line.
 */
export interface AndesTemplateTextNode {
  type: 'text';
  value: string;
  raw: string;
  loc: AndesTemplateLocation;
}

/** `{{ expression }}`, escaped for the output; `{{{ expression }}}` (`raw`) is written as is. */
export interface AndesTemplateOutputNode {
  type: 'output';
  expression: AndesTemplateExpression;
  raw: boolean;
  trim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** `{{! note }}` or `{{!-- note --}}`: never rendered. */
export interface AndesTemplateCommentNode {
  type: 'comment';
  value: string;
  /** Written with dashes, which lets the note contain `}}`. */
  block: boolean;
  trim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** One `{{#if}}` / `{{else if}}` arm. */
export interface AndesTemplateIfBranch {
  condition: AndesTemplateExpression;
  body: AndesTemplateNode[];
  trim: AndesTemplateTrim;
  /** The span of the opening tag of this arm. */
  loc: AndesTemplateLocation;
}

/** The `{{else}}` arm of a block. */
export interface AndesTemplateElseBranch {
  body: AndesTemplateNode[];
  trim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** `{{#if}}…{{else if}}…{{else}}…{{/if}}`; `{{#unless x}}` is an `if` with `unless: true`. */
export interface AndesTemplateIfNode {
  type: 'if';
  unless: boolean;
  branches: AndesTemplateIfBranch[];
  alternate: AndesTemplateElseBranch | null;
  closeTrim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** `{{#each items as item, index}}…{{else}}shown when empty{{/each}}`. */
export interface AndesTemplateEachNode {
  type: 'each';
  iterable: AndesTemplateExpression;
  item: string | null;
  index: string | null;
  body: AndesTemplateNode[];
  alternate: AndesTemplateElseBranch | null;
  openTrim: AndesTemplateTrim;
  closeTrim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** `{{#with customer as c}}…{{else}}shown when missing{{/with}}`. */
export interface AndesTemplateWithNode {
  type: 'with';
  value: AndesTemplateExpression;
  alias: string | null;
  body: AndesTemplateNode[];
  alternate: AndesTemplateElseBranch | null;
  openTrim: AndesTemplateTrim;
  closeTrim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

/** `{{> footer}}` or `{{> card product}}`: another template from the partials registry. */
export interface AndesTemplatePartialNode {
  type: 'partial';
  name: string;
  context: AndesTemplateExpression | null;
  trim: AndesTemplateTrim;
  loc: AndesTemplateLocation;
}

export type AndesTemplateNode =
  | AndesTemplateTextNode
  | AndesTemplateOutputNode
  | AndesTemplateCommentNode
  | AndesTemplateIfNode
  | AndesTemplateEachNode
  | AndesTemplateWithNode
  | AndesTemplatePartialNode;

export type AndesTemplateSourceIssueSeverity = 'error' | 'warning' | 'info';

/** A problem found while parsing, validating or rendering, with the span it points at. */
export interface AndesTemplateSourceIssue {
  severity: AndesTemplateSourceIssueSeverity;
  /** A stable identifier, e.g. `unclosed-block`, `unknown-variable`, `formatter-type`. */
  code: string;
  message: string;
  start: AndesTemplatePosition;
  end: AndesTemplatePosition;
  /** The variable the issue is about, when there is one. */
  path?: string | undefined;
}

/** A parsed template: the nodes, the source they came from and the syntax errors found. */
export interface AndesTemplateAst {
  type: 'template';
  body: AndesTemplateNode[];
  source: string;
  errors: AndesTemplateSourceIssue[];
}
