import { describe, expect, it } from 'vitest';

import type { AndesTemplateSchema } from './template-schema';
import { andesRenderTemplate } from './template-render';
import {
  andesExtractVariables,
  andesExtractVariableUsages,
  andesSampleDataFromSchema,
  andesValidateTemplate,
  andesVariablesToSchema,
} from './template-variables';
import { present } from './present';

const INVOICE = `<h1>Invoice {{ invoice.number }}</h1>
<p>{{ customer.name | titleCase }} — {{ customer.email ?? 'no email' }}</p>
<img src="{{ brand.logoUrl }}" alt="">
<a href="{{ invoice.payUrl }}">Pay</a>
{{#if customer.company}}<p>{{ customer.company.taxId }}</p>{{/if}}
{{#each invoice.lines as line, i}}{{ line.description }} {{ line.price | currency:invoice.currency }} {{ line.discount?.label }}{{/each}}
Due {{ invoice.dueDate | date:'long' }}, {{ invoice.lines | length }} lines, paid: {{ invoice.paid | yesno }}
{{#if invoice.total > 1000}}Big{{/if}}{{#with customer.address as a}}{{ a.city }}{{/with}}`;

const schema: AndesTemplateSchema = {
  invoice: {
    type: 'object',
    required: true,
    properties: {
      number: { type: 'text', example: 'F001-123' },
      payUrl: { type: 'url' },
      currency: { type: 'text', example: 'PEN' },
      dueDate: { type: 'date' },
      paid: { type: 'boolean' },
      total: { type: 'number' },
      lines: {
        type: 'list',
        items: {
          type: 'object',
          properties: {
            description: { type: 'text' },
            price: { type: 'number' },
            discount: {
              type: 'object',
              properties: { label: { type: 'text' } },
            },
          },
        },
      },
    },
  },
  customer: {
    type: 'object',
    properties: {
      name: { type: 'text' },
      email: { type: 'text' },
      company: {
        type: 'object',
        open: true,
        example: { taxId: '20123456789' },
      },
      address: { type: 'object', properties: { city: { type: 'text' } } },
    },
  },
};

describe('andesExtractVariables', () => {
  const variables = andesExtractVariables(INVOICE);
  const byPath = Object.fromEntries(variables.map((v) => [v.path, v]));

  it('lists every path, loop variables mapped back to their list', () => {
    expect(variables.map((v) => v.path)).toEqual([
      'customer.address',
      'customer.address.city',
      'customer.company',
      'customer.company.taxId',
      'customer.email',
      'customer.name',
      'invoice.currency',
      'invoice.dueDate',
      'invoice.lines',
      'invoice.lines[].description',
      'invoice.lines[].discount.label',
      'invoice.lines[].price',
      'invoice.number',
      'invoice.paid',
      'invoice.payUrl',
      'invoice.total',
    ]);
  });

  it('tells required from optional', () => {
    expect(present(byPath['invoice.number']).required).toBe(true);
    expect(present(byPath['customer.email']).required).toBe(false);
    expect(present(byPath['customer.company.taxId']).required).toBe(false);
    expect(present(byPath['invoice.lines[].discount.label']).required).toBe(
      false,
    );
    expect(present(byPath['customer.address.city']).required).toBe(false);
    expect(present(byPath['invoice.total']).required).toBe(false);
    expect(present(byPath['invoice.lines']).required).toBe(true);
  });

  it('infers types from formatters, blocks, URL attributes and comparisons', () => {
    expect(present(byPath['invoice.lines[].price']).type).toBe('number');
    expect(present(byPath['invoice.dueDate']).type).toBe('date');
    expect(present(byPath['invoice.lines']).type).toBe('list');
    expect(present(byPath['invoice.payUrl']).type).toBe('url');
    expect(present(byPath['invoice.paid']).type).toBe('boolean');
    expect(present(byPath['invoice.total']).type).toBe('number');
    expect(present(byPath['customer.address']).type).toBe('object');
    expect(present(byPath['customer.name']).type).toBe('text');
    expect(present(byPath['invoice.lines[].price']).inLoop).toBe(true);
    expect(present(byPath['invoice.currency']).kinds).toEqual(['argument']);
  });

  it('leaves out brand.* and system.* unless asked', () => {
    expect(variables.some((v) => v.root === 'brand')).toBe(false);
    const all = andesExtractVariables(INVOICE, { skipReserved: false });
    expect(all.find((v) => v.path === 'brand.logoUrl')?.type).toBe('image');
  });

  it('keeps positions of every use', () => {
    const usage = present(
      andesExtractVariableUsages('a\n  {{ user.name }}')[0],
    );
    expect(usage.loc.start).toMatchObject({ line: 2, column: 6 });
    expect(usage.written).toBe('user.name');
  });

  it('maps loops without a name, this and nested loops', () => {
    const paths = andesExtractVariables(
      '{{#each orders}}{{ id }}{{ this.total }}{{#each items as it}}{{ it.sku }}{{/each}}{{/each}}{{ @index }}',
    ).map((v) => v.path);
    expect(paths).toEqual([
      'orders',
      'orders[].id',
      'orders[].items',
      'orders[].items[].sku',
      'orders[].total',
    ]);
  });

  it('builds a schema from what a template uses', () => {
    const built = andesVariablesToSchema(andesExtractVariables(INVOICE));
    expect(built['invoice']).toMatchObject({ type: 'object', required: true });
    expect(present(built['invoice']).properties?.['lines']).toMatchObject({
      type: 'list',
      items: {
        type: 'object',
        properties: { price: { type: 'number' }, discount: { type: 'object' } },
      },
    });
    expect(
      andesValidateTemplate(INVOICE, built).filter(
        (i) => i.severity === 'error',
      ),
    ).toEqual([]);
  });

  it('reads a template with syntax errors as far as it can', () => {
    expect(
      andesExtractVariables('{{ a }} {{ b | }} {{#if c}}').map((v) => v.path),
    ).toEqual(['a', 'c']);
  });
});

describe('andesValidateTemplate', () => {
  const codes = (
    source: string,
    s: AndesTemplateSchema = schema,
    options = {},
  ) =>
    andesValidateTemplate(source, s, { reportUnused: false, ...options }).map(
      (i) => i.code,
    );

  it('accepts a valid template', () => {
    expect(andesValidateTemplate(INVOICE, schema)).toEqual([]);
  });

  it('reports unknown variables with a suggestion and their span', () => {
    const [issue] = andesValidateTemplate('Hi {{ custmer.name }}', schema, {
      reportUnused: false,
    });
    expect(issue).toMatchObject({
      severity: 'error',
      code: 'unknown-variable',
      path: 'custmer.name',
    });
    expect(present(issue).message).toBe(
      'Unknown variable "custmer"; did you mean "customer"?',
    );
    expect(present(issue).start).toMatchObject({ offset: 6, column: 7 });
    expect(
      present(
        andesValidateTemplate('{{ customer.nmae }}', schema, {
          reportUnused: false,
        })[0],
      ).message,
    ).toBe('"customer" has no field "nmae"; did you mean "name"?');
  });

  it('allows any field of an open object and known reserved namespaces', () => {
    expect(
      codes(
        '{{ customer.company.anything.deep }}{{ brand.colors.primary }}{{ system.year }}',
      ),
    ).toEqual([]);
    expect(codes('{{ brand.nope }}')).toEqual(['unknown-variable']);
  });

  it('reports wrong types', () => {
    expect(codes('{{ customer.name.first }}')).toEqual(['type-mismatch']);
    expect(codes('{{#each invoice.number}}x{{/each}}')).toEqual(['not-a-list']);
    expect(codes('{{ invoice.number | currency }}')).toEqual([
      'formatter-type',
    ]);
    expect(codes('{{ invoice.lines }}')).toEqual(['object-output']);
    expect(
      codes(
        '{{ invoice.lines | list }}{{ invoice.lines.length }}{{ invoice.lines[0].price }}',
      ),
    ).toEqual([]);
    expect(
      present(
        andesValidateTemplate('{{ invoice.number | currency }}', schema)[0],
      ).message,
    ).toBe('"currency" expects number, but "invoice.number" is text');
  });

  it('reports unknown formatters and wrong argument counts', () => {
    expect(codes('{{ invoice.total | curency }}')).toEqual([
      'unknown-formatter',
    ]);
    expect(
      present(
        andesValidateTemplate('{{ invoice.total | curency }}', schema, {
          reportUnused: false,
        })[0],
      ).message,
    ).toContain('did you mean "currency"?');
    expect(
      codes(
        "{{ invoice.number | upper:'x' }}{{ invoice.number | replace:'a' }}",
      ),
    ).toEqual(['formatter-arguments', 'formatter-arguments']);
    expect(
      codes('{{ invoice.number | shout }}', schema, {
        formatters: { shout: (v: unknown) => v },
      }),
    ).toEqual([]);
  });

  it('reports syntax errors and unbalanced blocks', () => {
    expect(codes('{{#if invoice.paid}}x')).toEqual(['unclosed-block']);
    expect(codes('{{/each}}')).toEqual(['unexpected-close']);
  });

  it('reports unreachable branches', () => {
    expect(codes('{{#if false}}a{{/if}}')).toEqual(['unreachable-branch']);
    expect(
      codes('{{#if invoice.paid}}a{{else if invoice.paid}}b{{/if}}'),
    ).toEqual(['unreachable-branch']);
    expect(codes('{{#if true}}a{{else}}b{{/if}}')).toEqual([
      'unreachable-branch',
    ]);
    expect(
      codes('{{#if invoice.paid}}a{{else if true}}b{{else}}c{{/if}}'),
    ).toEqual(['unreachable-branch']);
    expect(codes('{{#unless true}}a{{/unless}}')).toEqual([
      'unreachable-branch',
    ]);
    expect(codes('{{#if true}}a{{/if}}')).toEqual(['constant-condition']);
  });

  it('warns about raw output, unknown partials, reserved names and unused required variables', () => {
    expect(codes('{{{ invoice.number }}}')).toEqual(['raw-output']);
    expect(codes('{{> footr}}', schema, { partials: ['footer'] })).toEqual([
      'unknown-partial',
    ]);
    expect(
      codes(
        '',
        { brand: { type: 'text' }, total: { type: 'number', required: true } },
        { reportUnused: true },
      ),
    ).toEqual(['reserved-namespace', 'unused-variable']);
  });

  it('sorts issues by position', () => {
    const issues = andesValidateTemplate(
      '{{ b1 }} {{ a1 }}',
      {},
      { reportUnused: false },
    );
    expect(issues.map((i) => i.path)).toEqual(['b1', 'a1']);
  });
});

describe('andesSampleDataFromSchema', () => {
  it('builds preview data from examples, defaults, types and names', () => {
    const data = andesSampleDataFromSchema(
      {
        name: { type: 'text' },
        email: { type: 'text' },
        total: { type: 'number' },
        qty: { type: 'number' },
        active: { type: 'boolean', default: false },
        when: { type: 'date' },
        photo: { type: 'image' },
        site: { type: 'url' },
        code: { type: 'text', example: 'X-1' },
        lines: {
          type: 'list',
          items: {
            type: 'object',
            properties: {
              price: { type: 'number' },
              label: { type: 'text', label: 'Line' },
            },
          },
        },
      },
      { listLength: 3 },
    );
    expect(data).toMatchObject({
      name: 'Ana Torres',
      email: 'ana.torres@example.com',
      total: 59.9,
      qty: 2,
      active: false,
      when: '2026-03-14T15:30:00.000Z',
      site: 'https://example.com/site',
      code: 'X-1',
    });
    expect(String(data['photo'])).toMatch(/^data:image\/png;base64,/);
    expect(data['lines']).toEqual([
      { price: 59.9, label: 'Line' },
      { price: 109.8, label: 'Line 2' },
      { price: 159.7, label: 'Line 3' },
    ]);
    expect(data['brand']).toMatchObject({ name: 'Andes Coffee' });
    expect(data['system']).toMatchObject({
      year: 2026,
      unsubscribeUrl: 'https://example.com/unsubscribe',
    });
  });

  it('renders the invoice with its own sample data and no missing variable', () => {
    const data = andesSampleDataFromSchema(schema);
    expect(() =>
      andesRenderTemplate(INVOICE, data, { missing: 'error', locale: 'es-PE' }),
    ).not.toThrow();
  });

  it('can leave out the reserved namespaces', () => {
    expect(
      Object.keys(
        andesSampleDataFromSchema(
          { a: { type: 'text' } },
          { includeReserved: false },
        ),
      ),
    ).toEqual(['a']);
  });
});
