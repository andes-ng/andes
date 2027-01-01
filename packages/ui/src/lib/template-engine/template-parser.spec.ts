import { describe, expect, it } from 'vitest';

import type { AndesTemplateAst, AndesTemplateNode } from './template-ast';
import { AndesTemplateSyntaxError } from './template-errors';
import {
  andesParseTemplate,
  andesParseTemplateExpression,
} from './template-parser';
import {
  andesPrintTemplate,
  andesPrintTemplateExpression,
} from './template-printer';
import { present } from './present';

/** The tree without positions, so two parses of equal text compare equal. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(shape);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, inner] of Object.entries(value)) {
      if (key !== 'loc' && key !== 'source') {
        out[key] = shape(inner);
      }
    }
    return out;
  }
  return value;
}

function errorsOf(source: string) {
  return andesParseTemplate(source, { tolerant: true }).errors;
}

describe('andesParseTemplate: nodes', () => {
  it('reads text and an output tag', () => {
    const ast = andesParseTemplate('Hi {{ user.name }}!');
    expect(ast.body.map((n) => n.type)).toEqual(['text', 'output', 'text']);
    const output = ast.body[1] as Extract<
      AndesTemplateNode,
      { type: 'output' }
    >;
    expect(output.raw).toBe(false);
    expect(output.expression).toMatchObject({
      type: 'path',
      root: 'user',
      segments: [{ key: 'name', optional: false, computed: false }],
    });
    expect(output.loc.start).toEqual({ offset: 3, line: 1, column: 4 });
    expect(output.loc.end.offset).toBe(18);
  });

  it('reads paths with indexes, quoted keys, negative indexes and optional steps', () => {
    const expression = andesParseTemplateExpression(
      "items[0].tags[-1]?.label['first name']",
    );
    expect(expression).toMatchObject({
      type: 'path',
      root: 'items',
      segments: [
        { key: 0, computed: true },
        { key: 'tags', computed: false },
        { key: -1, computed: true },
        { key: 'label', optional: true },
        { key: 'first name', computed: true },
      ],
    });
  });

  it('reads formatters with arguments separated by colons or commas', () => {
    const expression = andesParseTemplateExpression(
      "order.total | currency:'USD' | truncate:10, '…'",
    );
    expect(expression).toMatchObject({
      type: 'pipe',
      formatter: 'truncate',
      args: [{ value: 10 }, { value: '…' }],
      input: { type: 'pipe', formatter: 'currency', args: [{ value: 'USD' }] },
    });
  });

  it('gives ?? a higher precedence than comparisons, and pipes the lowest', () => {
    expect(
      andesPrintTemplateExpression(andesParseTemplateExpression('a ?? 0 > 5')),
    ).toBe('a ?? 0 > 5');
    expect(andesParseTemplateExpression('a ?? b | upper')).toMatchObject({
      type: 'pipe',
      input: { type: 'binary', operator: '??' },
    });
    expect(andesParseTemplateExpression('a or b and not c')).toMatchObject({
      type: 'binary',
      operator: '||',
      word: true,
      right: {
        type: 'binary',
        operator: '&&',
        right: { type: 'not', word: true },
      },
    });
  });

  it('reads === and !== as == and !=', () => {
    expect(andesParseTemplateExpression('a === 1')).toMatchObject({
      operator: '==',
    });
    expect(andesParseTemplateExpression("a !== 'x'")).toMatchObject({
      operator: '!=',
    });
  });

  it('reads literals: strings with escapes, numbers, negatives, booleans and null', () => {
    expect(andesParseTemplateExpression("'it\\'s'")).toMatchObject({
      value: "it's",
    });
    expect(andesParseTemplateExpression('"a\\nb"')).toMatchObject({
      value: 'a\nb',
    });
    expect(andesParseTemplateExpression('12.5')).toMatchObject({ value: 12.5 });
    expect(andesParseTemplateExpression('-3')).toMatchObject({ value: -3 });
    expect(andesParseTemplateExpression('true')).toMatchObject({ value: true });
    expect(andesParseTemplateExpression('null')).toMatchObject({ value: null });
  });

  it('reads if / else if / else, unless, each with names, with, partials and comments', () => {
    const ast = andesParseTemplate(
      '{{#if a}}A{{else if b}}B{{else}}C{{/if}}{{#unless d}}D{{/unless}}{{#each items as item, i}}{{ item }}{{else}}none{{/each}}{{#with user as u}}{{ u.name }}{{/with}}{{> footer brand}}{{! note }}{{!-- has }} --}}',
    );
    const [ifNode, unless, each, withNode, partial, comment, dashed] = ast.body;
    expect(ifNode).toMatchObject({
      type: 'if',
      unless: false,
      branches: [{}, {}],
      alternate: { body: [{ value: 'C' }] },
    });
    expect(unless).toMatchObject({ type: 'if', unless: true });
    expect(each).toMatchObject({
      type: 'each',
      item: 'item',
      index: 'i',
      alternate: { body: [{ value: 'none' }] },
    });
    expect(withNode).toMatchObject({ type: 'with', alias: 'u' });
    expect(partial).toMatchObject({
      type: 'partial',
      name: 'footer',
      context: { root: 'brand' },
    });
    expect(comment).toMatchObject({
      type: 'comment',
      value: ' note ',
      block: false,
    });
    expect(dashed).toMatchObject({
      type: 'comment',
      value: ' has }} ',
      block: true,
    });
  });

  it('reads raw output with triple braces and with &', () => {
    const ast = andesParseTemplate('{{{ html }}}{{& html }}');
    expect(ast.body).toMatchObject([{ raw: true }, { raw: true }]);
  });

  it('keeps a string holding }} inside one tag', () => {
    const ast = andesParseTemplate("{{ a | default:'}}' }}x");
    expect(ast.body).toHaveLength(2);
    expect(ast.body[1]).toMatchObject({ value: 'x' });
  });

  it('writes \\{{ as literal braces', () => {
    const ast = andesParseTemplate('Use \\{{ name }} to insert');
    expect(ast.body).toHaveLength(1);
    expect(ast.body[0]).toMatchObject({
      value: 'Use {{ name }} to insert',
      raw: 'Use \\{{ name }} to insert',
    });
  });
});

describe('andesParseTemplate: whitespace', () => {
  it('removes the lines block tags stand alone on', () => {
    const ast = andesParseTemplate(
      'Items:\n  {{#each items as i}}\n  - {{ i }}\n  {{/each}}\nEnd',
    );
    const values = ast.body.flatMap((n) =>
      n.type === 'each'
        ? n.body.map((b) => (b.type === 'text' ? b.value : '<out>'))
        : n.type === 'text'
          ? [n.value]
          : [],
    );
    expect(values).toEqual(['Items:\n', '  - ', '<out>', '\n', 'End']);
  });

  it('keeps the lines with options.standaloneLines off', () => {
    const ast = andesParseTemplate('a\n{{#if x}}\nb\n{{/if}}\n', {
      standaloneLines: false,
    });
    expect((ast.body[0] as { value: string }).value).toBe('a\n');
    expect(
      (
        present(
          (ast.body[1] as Extract<AndesTemplateNode, { type: 'if' }>)
            .branches[0],
        ).body[0] as { value: string }
      ).value,
    ).toBe('\nb\n');
  });

  it('trims around ~ and keeps the typed text in raw', () => {
    const ast = andesParseTemplate('a   {{~ x ~}}   b');
    expect(ast.body[0]).toMatchObject({ value: 'a', raw: 'a   ' });
    expect(ast.body[2]).toMatchObject({ value: 'b', raw: '   b' });
  });
});

/** What a call throws, so the assertions on it never sit inside a branch. */
function thrownBy(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('andesParseTemplate: errors and positions', () => {
  it('throws an AndesTemplateSyntaxError with the line and column', () => {
    expect(() => andesParseTemplate('Hi\n  {{#if a}}x')).toThrow(
      AndesTemplateSyntaxError,
    );
    const caught = thrownBy(() => andesParseTemplate('Hi\n  {{#if a}}x'));
    const syntax = caught as AndesTemplateSyntaxError;
    expect(syntax.position).toMatchObject({ line: 2, column: 3 });
    expect(present(syntax.issues[0]).code).toBe('unclosed-block');
    expect(syntax.message).toContain('2:3');
  });

  it.each([
    ['{{ name', 'unclosed-tag', 'Unclosed tag', 0],
    ['{{/if}}', 'unexpected-close', 'never opened', 0],
    [
      '{{#if a}}{{/each}}{{/if}}',
      'unexpected-close',
      'the open block is #if',
      9,
    ],
    ['{{#each xs}}{{#if a}}{{/each}}', 'unclosed-block', 'is not closed', 12],
    ['{{else}}', 'stray-else', 'outside a block', 0],
    ['{{#if a}}{{else}}{{else}}{{/if}}', 'duplicate-else', 'only have one', 17],
    [
      '{{#if a}}{{else}}{{else if b}}{{/if}}',
      'duplicate-else',
      'must come last',
      17,
    ],
    [
      '{{#each xs}}{{else if b}}{{/each}}',
      'misplaced-else-if',
      'only allowed in #if',
      12,
    ],
    ['{{#for x}}{{/for}}', 'unknown-block', 'Unknown block "#for"', 2],
    ['{{ a | }}', 'syntax', 'Expected a formatter name', 7],
    ['{{ a | currency: }}', 'syntax', 'Expected an argument', 17],
    ["{{ 'abc }}", 'syntax', 'Unterminated string', 3],
    ['{{ a.__proto__.b }}', 'forbidden-key', 'cannot be used in a path', 5],
    ['{{ constructor }}', 'forbidden-key', 'cannot be used in a path', 3],
    ["{{ a['__proto__'] }}", 'forbidden-key', 'cannot be used in a path', 5],
    ['{{ a b }}', 'syntax', 'Unexpected "b"', 5],
    ['{{ }}', 'syntax', 'Empty tag', 0],
    ['{{#if}}{{/if}}', 'syntax', 'needs an expression', 5],
    ['{{#if a as b}}{{/if}}', 'syntax', '"as" is only allowed', 8],
    ['{{#each xs as}}{{/each}}', 'syntax', 'Expected a name after "as"', 13],
    [
      '{{#each xs as true}}{{/each}}',
      'syntax',
      'Expected a name after "as"',
      14,
    ],
    ['{{>}}', 'syntax', 'Expected a partial name', 2],
    ['{{ a # b }}', 'syntax', 'Unexpected character "#"', 5],
    ['{{!-- open', 'unclosed-tag', 'Unclosed comment', 0],
  ])('%s gives %s', (source, code, message, offset) => {
    const errors = errorsOf(source);
    expect(errors.length).toBeGreaterThan(0);
    expect(present(errors[0]).code).toBe(code);
    expect(present(errors[0]).message).toContain(message);
    expect(present(errors[0]).start.offset).toBe(offset);
  });

  it('collects several errors in tolerant mode and keeps bad tags as text', () => {
    const ast = andesParseTemplate('{{ a | }} ok {{ b }} {{#if c}}', {
      tolerant: true,
    });
    expect(ast.errors.map((e) => e.code)).toEqual(['syntax', 'unclosed-block']);
    expect(ast.body[0]).toMatchObject({ type: 'text', raw: '{{ a | }} ok ' });
    expect(andesPrintTemplate(ast)).toBe(
      '{{ a | }} ok {{ b }} {{#if c}}{{/if}}',
    );
  });

  it('counts lines and columns across \\r\\n and multi-line tags', () => {
    const errors = errorsOf('one\r\ntwo\r\n  {{ x |\n  }}');
    expect(present(errors[0]).start).toMatchObject({ line: 4, column: 3 });
  });
});

describe('andesPrintTemplate: round trip', () => {
  const samples = [
    'Hello {{ user.firstName | capitalize }}, you have {{ count | plural:"# message":"# messages" }}.',
    '{{#if order.total > 100 and not user.vip}}Free shipping{{else if order.total >= 50}}Almost!{{else}}Add more{{/if}}',
    '{{#each order.items as item, i}}{{ @number }}. {{ item.name }} x{{ item.qty }} = {{ item.price * item.qty }}{{/each}}'.replace(
      ' * item.qty',
      '',
    ),
    "{{#with customer as c}}{{ c.address?.city ?? 'Lima' }}{{else}}Guest{{/with}}",
    '{{> footer brand}}{{!-- keep }} --}}{{! short }}{{{ raw.html }}}',
    '{{~#unless (items | length) > 0~}} empty {{~/unless~}}',
    "{{ a['first name'] }}{{ list[-1] }}{{ tags.0 }}{{ x | default:'it\\'s' }}",
    '\\{{ literal }} and {{ (a || b) && c }} and {{ !(a == b) }}',
    "{{ count | plural:'one':'other' | upper }}{{ (name | upper) ?? 'x' }}",
  ];

  it.each(samples)('parse(print(parse(x))) equals parse(x): %s', (source) => {
    const ast = andesParseTemplate(source);
    const printed = andesPrintTemplate(ast);
    expect(shape(andesParseTemplate(printed))).toEqual(shape(ast));
    expect(andesPrintTemplate(andesParseTemplate(printed))).toBe(printed);
  });

  it('prints canonical tags', () => {
    expect(
      andesPrintTemplate(
        andesParseTemplate('{{user.name|upper}}{{#if  a}}x{{/if}}{{&h}}'),
      ),
    ).toBe('{{ user.name | upper }}{{#if a}}x{{/if}}{{{ h }}}');
  });

  it('prints nodes an editor builds without raw text', () => {
    const ast: AndesTemplateAst = {
      type: 'template',
      source: '',
      errors: [],
      body: [
        {
          type: 'text',
          value: 'Type {{ to insert',
          loc: undefined as never,
        } as never,
        {
          type: 'output',
          raw: false,
          trim: { before: false, after: false },
          loc: undefined as never,
          expression: {
            type: 'pipe',
            formatter: 'currency',
            args: [{ type: 'literal', value: 'PEN', loc: undefined as never }],
            loc: undefined as never,
            input: {
              type: 'path',
              root: 'order',
              segments: [
                { key: 'first total', optional: false, computed: false },
              ],
              loc: undefined as never,
            },
          },
        },
      ],
    };
    expect(andesPrintTemplate(ast)).toBe(
      "Type \\{{ to insert{{ order['first total'] | currency:'PEN' }}",
    );
  });

  it('adds parentheses only where needed', () => {
    for (const source of [
      '(a || b) && c',
      'a || b && c',
      '!(a && b)',
      'not a',
      '(a | upper) == b',
      "a | default:(b ?? 'x')",
    ]) {
      const printed = andesPrintTemplateExpression(
        andesParseTemplateExpression(source),
      );
      expect(shape(andesParseTemplateExpression(printed))).toEqual(
        shape(andesParseTemplateExpression(source)),
      );
    }
    expect(
      andesPrintTemplateExpression(
        andesParseTemplateExpression('(a && b) || c'),
      ),
    ).toBe('a && b || c');
  });
});
