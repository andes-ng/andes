import type {
  AndesTemplateAst,
  AndesTemplateElseBranch,
  AndesTemplateExpression,
  AndesTemplateNode,
  AndesTemplatePathExpression,
  AndesTemplateTrim,
} from './template-ast';

/*
 * Writes a syntax tree back to template source. Text is written as it was typed (`raw`), tags in
 * one canonical spelling, so `andesParseTemplate(andesPrintTemplate(ast))` gives the same tree and printing
 * twice gives the same text.
 */

const PRECEDENCE = {
  pipe: 0,
  or: 1,
  and: 2,
  not: 3,
  comparison: 4,
  coalesce: 5,
  primary: 6,
} as const;

function levelOf(expression: AndesTemplateExpression): number {
  switch (expression.type) {
    case 'pipe':
      return PRECEDENCE.pipe;
    case 'not':
      return PRECEDENCE.not;
    case 'binary':
      return expression.operator === '||'
        ? PRECEDENCE.or
        : expression.operator === '&&'
          ? PRECEDENCE.and
          : expression.operator === '??'
            ? PRECEDENCE.coalesce
            : PRECEDENCE.comparison;
    default:
      return PRECEDENCE.primary;
  }
}

function isIdentifier(key: string): boolean {
  if (!key) {
    return false;
  }
  for (let i = 0; i < key.length; i++) {
    const code = key.charCodeAt(i);
    const letter =
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      code === 95 ||
      code === 36 ||
      code > 127;
    const digit = code >= 48 && code <= 57;
    if (!(letter || (i > 0 && digit))) {
      return false;
    }
  }
  return true;
}

/** A string literal in single quotes. */
export function andesQuoteTemplateString(value: string): string {
  let out = "'";
  for (const ch of value) {
    out +=
      ch === "'" || ch === '\\'
        ? `\\${ch}`
        : ch === '\n'
          ? '\\n'
          : ch === '\t'
            ? '\\t'
            : ch;
  }
  return `${out}'`;
}

/** `user.address?.city`, `items[0].price`, `row['first name']`. */
export function andesPrintTemplatePath(
  path: AndesTemplatePathExpression,
): string {
  let out = path.root;
  for (const segment of path.segments) {
    const dot = segment.optional ? '?.' : '.';
    if (
      segment.computed ||
      (typeof segment.key === 'string' && !isIdentifier(segment.key))
    ) {
      const key =
        typeof segment.key === 'number'
          ? String(segment.key)
          : andesQuoteTemplateString(segment.key);
      out += `${segment.optional ? '?.' : ''}[${key}]`;
    } else {
      out += `${dot}${segment.key}`;
    }
  }
  return out;
}

function wrap(expression: AndesTemplateExpression, minimum: number): string {
  const text = andesPrintTemplateExpression(expression);
  return levelOf(expression) < minimum ? `(${text})` : text;
}

/** Writes one expression, adding parentheses only where the grammar needs them. */
export function andesPrintTemplateExpression(
  expression: AndesTemplateExpression,
): string {
  switch (expression.type) {
    case 'path':
      return andesPrintTemplatePath(expression);
    case 'literal': {
      const { value } = expression;
      return typeof value === 'string'
        ? andesQuoteTemplateString(value)
        : String(value);
    }
    case 'not':
      return `${expression.word ? 'not ' : '!'}${wrap(expression.argument, PRECEDENCE.not)}`;
    case 'binary': {
      const { operator } = expression;
      if (operator === '||' || operator === '&&') {
        const level = operator === '||' ? PRECEDENCE.or : PRECEDENCE.and;
        const word = expression.word
          ? operator === '||'
            ? 'or'
            : 'and'
          : operator;
        return `${wrap(expression.left, level)} ${word} ${wrap(expression.right, level + 1)}`;
      }
      if (operator === '??') {
        return `${wrap(expression.left, PRECEDENCE.coalesce)} ?? ${wrap(expression.right, PRECEDENCE.primary)}`;
      }
      return `${wrap(expression.left, PRECEDENCE.coalesce)} ${operator} ${wrap(expression.right, PRECEDENCE.coalesce)}`;
    }
    case 'pipe': {
      const args = expression.args
        .map((arg) => `:${wrap(arg, PRECEDENCE.coalesce)}`)
        .join('');
      return `${wrap(expression.input, PRECEDENCE.pipe)} | ${expression.formatter}${args}`;
    }
  }
}

function tag(trim: AndesTemplateTrim, inner: string): string {
  return `{{${trim.before ? '~' : ''}${inner}${trim.after ? '~' : ''}}}`;
}

/** Escapes text so it prints as literal text (a typed `{{` becomes `\{{`). */
export function andesEscapeTemplateText(value: string): string {
  return value.split('{{').join('\\{{');
}

function printElse(alternate: AndesTemplateElseBranch | null): string {
  return alternate
    ? tag(alternate.trim, 'else') + printNodes(alternate.body)
    : '';
}

function printNode(node: AndesTemplateNode): string {
  switch (node.type) {
    case 'text':
      // An editor may build text nodes without `raw`: then the value is escaped.
      return (
        (node.raw as string | undefined) ?? andesEscapeTemplateText(node.value)
      );
    case 'output':
      return node.raw
        ? `{{{ ${andesPrintTemplateExpression(node.expression)} }}}`
        : tag(node.trim, ` ${andesPrintTemplateExpression(node.expression)} `);
    case 'comment':
      return node.block
        ? `{{${node.trim.before ? '~' : ''}!--${node.value}--${node.trim.after ? '~' : ''}}}`
        : tag(node.trim, `!${node.value}`);
    case 'partial':
      return tag(
        node.trim,
        `> ${node.name}${node.context ? ` ${andesPrintTemplateExpression(node.context)}` : ''}`,
      );
    case 'if': {
      let out = '';
      node.branches.forEach((branch, index) => {
        const head =
          index === 0
            ? `#${node.unless ? 'unless' : 'if'} ${andesPrintTemplateExpression(branch.condition)}`
            : `else if ${andesPrintTemplateExpression(branch.condition)}`;
        out += tag(branch.trim, head) + printNodes(branch.body);
      });
      return (
        out +
        printElse(node.alternate) +
        tag(node.closeTrim, `/${node.unless ? 'unless' : 'if'}`)
      );
    }
    case 'each': {
      const names = node.item
        ? ` as ${node.item}${node.index ? `, ${node.index}` : ''}`
        : '';
      return (
        tag(
          node.openTrim,
          `#each ${andesPrintTemplateExpression(node.iterable)}${names}`,
        ) +
        printNodes(node.body) +
        printElse(node.alternate) +
        tag(node.closeTrim, '/each')
      );
    }
    case 'with':
      return (
        tag(
          node.openTrim,
          `#with ${andesPrintTemplateExpression(node.value)}${node.alias ? ` as ${node.alias}` : ''}`,
        ) +
        printNodes(node.body) +
        printElse(node.alternate) +
        tag(node.closeTrim, '/with')
      );
  }
}

function printNodes(nodes: readonly AndesTemplateNode[]): string {
  return nodes.map(printNode).join('');
}

/** Writes a template (or a list of nodes) back to source. */
export function andesPrintTemplate(
  template: AndesTemplateAst | readonly AndesTemplateNode[],
): string {
  return printNodes(
    Array.isArray(template) ? template : (template as AndesTemplateAst).body,
  );
}
