import { makeTable, wrapInLogic } from './rich-text-document';
import {
  caret,
  createState,
  makeAtomRun,
  makeBlock,
  makeRun,
  paragraph,
} from './rich-text-model';
import {
  andesTemplateCheck,
  andesTemplateEachParts,
  andesTemplateFlatten,
  andesTemplateIsPath,
  andesTemplateParseBlock,
  andesTemplateParseVariable,
  andesTemplateResolve,
  andesTemplateSampleData,
  andesTemplateShortPath,
  andesTemplateTokens,
  AndesTemplateVariable,
} from './rich-text-template';
import { present } from './present';

const CATALOGUE: AndesTemplateVariable[] = [
  {
    label: 'Customer',
    children: [
      { path: 'customer.name', label: 'Name', sample: 'Ana', required: true },
      { path: 'customer.vip', label: 'VIP', type: 'boolean', sample: true },
    ],
  },
  {
    path: 'items',
    label: 'Items',
    type: 'list',
    sample: [{ name: 'A' }],
    children: [{ path: 'name', label: 'Name' }],
  },
];

describe('template tokens', () => {
  it('checks paths', () => {
    expect(andesTemplateIsPath('a.b[0].c')).toBe(true);
    expect(andesTemplateIsPath('@index')).toBe(true);
    expect(andesTemplateIsPath('a..b')).toBe(false);
    expect(andesTemplateIsPath('a[x]')).toBe(false);
    expect(andesTemplateIsPath('a b')).toBe(false);
    expect(andesTemplateIsPath('')).toBe(false);
  });

  it('reads values with formats and fallbacks', () => {
    expect(
      andesTemplateParseVariable(" order.total | currency:'USD' ?? 'n/a' "),
    ).toEqual({
      kind: 'variable',
      path: 'order.total',
      filters: "currency:'USD'",
      fallback: 'n/a',
    });
    expect(andesTemplateParseVariable("name | default:'friend'")).toEqual({
      kind: 'variable',
      path: 'name',
      fallback: 'friend',
    });
    expect(andesTemplateParseVariable("a | x:'b|c'")?.filters).toBe("x:'b|c'");
    expect(andesTemplateParseVariable('#if a')).toBeNull();
    expect(andesTemplateParseVariable('a |')).toBeNull();
  });

  it('reads logic tokens', () => {
    expect(andesTemplateParseBlock('#if a.b')).toEqual({
      kind: 'if',
      expr: 'a.b',
    });
    expect(andesTemplateParseBlock('#each items as item')).toEqual({
      kind: 'each',
      expr: 'items as item',
    });
    expect(andesTemplateParseBlock('else')).toEqual({ kind: 'else' });
    expect(andesTemplateParseBlock('/each')).toEqual({ kind: 'end' });
    expect(andesTemplateParseBlock('#if')).toBeNull();
    expect(andesTemplateEachParts('items')).toEqual({
      list: 'items',
      alias: 'this',
    });
  });

  it('finds tokens without a regular expression', () => {
    expect(
      andesTemplateTokens('a {{ b }} c {{d}} {{ e').map((t) => t.inner),
    ).toEqual([' b ', 'd']);
  });

  it('flattens the catalogue and builds sample data', () => {
    const flat = andesTemplateFlatten(CATALOGUE);
    expect(flat.map((e) => `${e.group}/${e.path}`)).toEqual([
      'Customer/customer.name',
      'Customer/customer.vip',
      '/items',
    ]);
    expect(andesTemplateSampleData(CATALOGUE)).toEqual({
      customer: { name: 'Ana', vip: true },
      items: [{ name: 'A' }],
    });
  });

  it('resolves paths and refuses prototype keys', () => {
    expect(andesTemplateResolve({ a: [{ b: 2 }] }, 'a[0].b')).toBe(2);
    expect(andesTemplateResolve({}, '__proto__')).toBeUndefined();
    expect(andesTemplateResolve({ a: [1, 2] }, 'a.length')).toBe(2);
  });

  it('leaves the base objects alone when a catalogue path names them', () => {
    const data = andesTemplateSampleData([
      { path: '__proto__.polluted', label: 'A', type: 'text', sample: 'x' },
      { path: 'constructor.prototype.polluted', label: 'B', sample: 'x' },
      { path: 'customer.name', label: 'C', sample: 'Ana' },
    ]);

    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(data).toEqual({ customer: { name: 'Ana' } });
  });

  it('shortens long paths from the middle', () => {
    expect(andesTemplateShortPath('a.b')).toBe('a.b');
    expect(
      andesTemplateShortPath(
        'customer.billing.address.postalCode',
        20,
      ).startsWith('…'),
    ).toBe(true);
  });
});

describe('template checks', () => {
  const chip = (path: string, extra = {}) =>
    makeAtomRun({ kind: 'variable', path, ...extra });

  it('reports unknown variables, missing fallbacks and unknown formatters', () => {
    const blocks = [
      makeBlock('paragraph', [
        chip('customer.name'),
        makeRun(' '),
        chip('customer.code'),
        chip('customer.vip', { filters: 'shout' }),
      ]),
    ];
    const { variables, issues } = andesTemplateCheck(blocks, CATALOGUE);

    expect(variables).toEqual([
      'customer.name',
      'customer.code',
      'customer.vip',
    ]);
    expect(issues.map((i) => `${i.kind}:${i.path ?? ''}`).sort()).toEqual([
      'missing-fallback:customer.name',
      'unknown-formatter:customer.vip',
      'unknown-variable:customer.code',
    ]);
  });

  it('resolves loop aliases against the list fields', () => {
    const state = createState(
      [makeBlock('paragraph', [chip('item.name'), chip('item.price')])],
      caret(0, 0),
    );
    const wrapped = wrapInLogic(state, 'each', 'items as item');
    const { variables, issues } = andesTemplateCheck(wrapped.blocks, CATALOGUE);

    expect(variables).toEqual(['items', 'items[].name', 'items[].price']);
    expect(issues.map((i) => i.path)).toEqual(['item.price']);
  });

  it('checks repeated table rows', () => {
    const table = makeTable(1, 1).map((cell) => ({
      ...cell,
      cell: { ...present(cell.cell), each: 'items as row' },
      runs: [chip('row.name')],
    }));
    expect(andesTemplateCheck(table, CATALOGUE).issues).toEqual([]);
  });

  it('reports unbalanced blocks, loops over non-lists and missing alternative text', () => {
    const blocks = [
      makeBlock('template', [], {
        template: { kind: 'each', expr: 'customer.name as x' },
      }),
      makeBlock('template', [], { template: { kind: 'if', expr: '' } }),
      makeBlock('image', [], { image: { src: '/a.png', alt: '' } }),
      makeBlock('template', [], { template: { kind: 'end' } }),
      makeBlock('template', [], { template: { kind: 'end' } }),
      makeBlock('template', [], { template: { kind: 'end' } }),
    ];
    const kinds = andesTemplateCheck(blocks, CATALOGUE).issues.map(
      (i) => i.kind,
    );
    expect(kinds).toEqual([
      'not-a-list',
      'empty-expression',
      'missing-alt',
      'unexpected-block',
    ]);
    expect(
      andesTemplateCheck([present(blocks[0])], null).issues.map((i) => i.kind),
    ).toEqual(['unclosed-block']);
  });

  it('accepts anything without a catalogue except broken syntax', () => {
    const blocks = [
      makeBlock('paragraph', [chip('anything.at.all')]),
      paragraph('x'),
    ];
    expect(andesTemplateCheck(blocks, null).issues).toEqual([]);
  });
});
