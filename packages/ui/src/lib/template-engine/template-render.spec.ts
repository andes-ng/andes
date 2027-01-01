import { describe, expect, it } from 'vitest';

import {
  AndesTemplateLimitError,
  AndesTemplateRenderError,
} from './template-errors';
import { andesMarkSafeHtml } from './template-escape';
import { andesParseTemplate } from './template-parser';
import {
  andesRenderTemplate,
  andesRenderTemplateDetailed,
  type AndesTemplateEngineRenderOptions,
} from './template-render';

const text = (
  source: string,
  data: unknown = {},
  options: AndesTemplateEngineRenderOptions = {},
) => andesRenderTemplate(source, data, { escape: 'text', ...options });

const data = {
  user: {
    name: 'Ana',
    vip: true,
    age: 34,
    address: { city: 'Cusco' },
    tags: ['a', 'b', 'c'],
  },
  items: [
    { name: 'Coffee', price: 12.5, qty: 2 },
    { name: 'Tea', price: 8, qty: 1 },
  ],
  empty: [],
  count: 0,
  map: { x: 1, y: 2 },
};

describe('andesRenderTemplate: values and paths', () => {
  it('writes paths, indexes, negative indexes and length', () => {
    expect(
      text(
        '{{ user.name }} {{ items[1].name }} {{ user.tags[-1] }} {{ items.length }} {{ user.tags.0 }}',
        data,
      ),
    ).toBe('Ana Tea c 2 a');
  });

  it('writes numbers, booleans, lists and objects as plain text', () => {
    expect(
      text('{{ user.age }} {{ user.vip }} {{ user.tags }} {{ map }}', data),
    ).toBe('34 true a, b, c {"x":1,"y":2}');
  });

  it('uses ?? only for missing values and default also for empty ones', () => {
    expect(
      text(
        "{{ user.nick ?? 'friend' }} {{ count ?? 9 }} {{ empty | default:'none' }} {{ '' | default:'blank' }}",
        data,
      ),
    ).toBe('friend 0 none blank');
  });

  it('reads data through @root inside a loop', () => {
    expect(
      text('{{#each items as i}}{{ @root.user.name }}{{/each}}', data),
    ).toBe('AnaAna');
  });

  it('accepts a parsed template', () => {
    expect(
      andesRenderTemplate(andesParseTemplate('Hi {{ user.name }}'), data, {
        escape: 'text',
      }),
    ).toBe('Hi Ana');
  });
});

describe('andesRenderTemplate: blocks', () => {
  it('runs if / else if / else and unless', () => {
    const source =
      '{{#if user.age > 40}}old{{else if user.age >= 30 and user.vip}}vip{{else}}young{{/if}}{{#unless empty}}!{{/unless}}';
    expect(text(source, data)).toBe('vip!');
    expect(text(source, { user: { age: 50 } })).toBe('old!');
    expect(text(source, { user: { age: 20 }, empty: [1] })).toBe('young');
  });

  it('compares numbers with numeric text, strings by order, dates by time', () => {
    expect(
      text(
        "{{#if a == '5'}}y{{/if}}{{#if b < 'b'}}y{{/if}}{{#if c > d}}y{{/if}}{{#if a != null}}y{{/if}}",
        {
          a: 5,
          b: 'a',
          c: new Date(2026, 1, 2),
          d: new Date(2026, 1, 1),
        },
      ),
    ).toBe('yyyy');
    expect(
      text("{{#if a < 'x'}}y{{else}}n{{/if}}{{#if missing == null}}m{{/if}}", {
        a: 5,
      }),
    ).toBe('nm');
  });

  it('treats an empty list as false', () => {
    expect(
      text('{{#if empty}}y{{else}}n{{/if}}{{#if items}}y{{/if}}', data),
    ).toBe('ny');
  });

  it('loops with an item name, an index name and the @ helpers', () => {
    const source =
      '{{#each items as item, i}}{{ i }}:{{ item.name }}@{{ @index }}/{{ @number }}/{{ @length }}{{#if @first}}F{{/if}}{{#if @last}}L{{/if}};{{/each}}';
    expect(text(source, data)).toBe('0:Coffee@0/1/2F;1:Tea@1/2/2L;');
  });

  it('loops over an object with keys and over a list without a name', () => {
    expect(text('{{#each map as v, k}}{{ k }}={{ v }} {{/each}}', data)).toBe(
      'x=1 y=2 ',
    );
    expect(
      text('{{#each items}}{{ name }}={{ this.price }},{{/each}}', data),
    ).toBe('Coffee=12.5,Tea=8,');
    expect(text('{{#each user.tags}}{{ this }}{{ @key }}{{/each}}', data)).toBe(
      'a0b1c2',
    );
  });

  it('renders the else of each for an empty or missing list', () => {
    expect(
      text(
        '{{#each empty}}x{{else}}none{{/each}}|{{#each nothing}}x{{else}}none{{/each}}',
        data,
      ),
    ).toBe('none|none');
  });

  it('nests loops, an inner name shadowing an outer one', () => {
    const source =
      '{{#each rows as row}}[{{#each row.cells as row}}{{ row }}{{/each}}]{{/each}}';
    expect(text(source, { rows: [{ cells: [1, 2] }, { cells: [3] }] })).toBe(
      '[12][3]',
    );
  });

  it('opens a scope with with, with or without a name, and renders else when missing', () => {
    expect(
      text(
        '{{#with user.address as a}}{{ a.city }}{{/with}}{{#with user.address}}/{{ city }}{{/with}}',
        data,
      ),
    ).toBe('Cusco/Cusco');
    expect(text('{{#with user.job}}x{{else}}no job{{/with}}', data)).toBe(
      'no job',
    );
  });

  it('removes the lines of stand-alone block tags in plain text', () => {
    const source =
      'Order:\n{{#each items as i}}\n- {{ i.name }}\n{{/each}}\nThanks';
    expect(text(source, data)).toBe('Order:\n- Coffee\n- Tea\nThanks');
  });
});

describe('andesRenderTemplate: partials', () => {
  it('includes partials with or without a context, recursively', () => {
    const partials = {
      footer: '-- {{ brand }}',
      line: '{{ name }}: {{ qty }}',
      tree: '{{ label }}{{#if children}}({{#each children}}{{> tree this}}{{/each}}){{/if}}',
    };
    expect(text('{{> footer}}', { brand: 'Andes' }, { partials })).toBe(
      '-- Andes',
    );
    expect(
      text('{{#each items as i}}{{> line i}};{{/each}}', data, { partials }),
    ).toBe('Coffee: 2;Tea: 1;');
    expect(
      text(
        '{{> tree root}}',
        {
          root: {
            label: 'a',
            children: [
              { label: 'b', children: [{ label: 'c' }] },
              { label: 'd' },
            ],
          },
        },
        { partials },
      ),
    ).toBe('a(b(c)d)');
  });

  it('throws for an unknown partial and stops endless recursion at maxDepth', () => {
    expect(() => text('{{> nope}}')).toThrow(AndesTemplateRenderError);
    expect(() =>
      text('{{> loop}}', {}, { partials: { loop: 'x{{> loop}}' } }),
    ).toThrow(AndesTemplateLimitError);
  });
});

describe('andesRenderTemplate: missing variables', () => {
  const source = 'Hi {{ user.first }} {{ items[5].name | upper }}!';

  it('writes nothing by default and lists what is missing', () => {
    const result = andesRenderTemplateDetailed(source, data, {
      escape: 'text',
    });
    expect(result.output).toBe('Hi  !');
    expect(result.missing).toEqual(['user.first', 'items[5].name']);
  });

  it('keeps the tag with keep', () => {
    expect(text(source, data, { missing: 'keep' })).toBe(
      'Hi {{ user.first }} {{ items[5].name | upper }}!',
    );
  });

  it('writes a placeholder with placeholder', () => {
    expect(text(source, data, { missing: 'placeholder' })).toBe(
      'Hi [user.first] [items[5].name]!',
    );
    expect(
      text(source, data, {
        missing: 'placeholder',
        placeholder: (p) => `<${p}>`,
      }),
    ).toBe('Hi <user.first> <items[5].name>!');
  });

  it('throws with the path and position with error', () => {
    let thrown: unknown;
    try {
      text('ok\n  {{ user.first }}', data, { missing: 'error' });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toMatchObject({
      code: 'missing-variable',
      path: 'user.first',
      position: { line: 2, column: 3 },
    });
  });

  it('does not report values behind ?., ?? or default, nor null values', () => {
    const result = andesRenderTemplateDetailed(
      "{{ user.job?.title }}{{ user.job ?? '' }}{{ user.job | default:'-' }}{{ n }}",
      { ...data, n: null },
      {
        escape: 'text',
        missing: 'error',
      },
    );
    expect(result.output).toBe('-');
    expect(result.missing).toEqual([]);
  });

  it('never fails a condition on a missing value', () => {
    expect(
      text('{{#if user.job.title}}y{{else}}n{{/if}}', data, {
        missing: 'error',
      }),
    ).toBe('n');
  });
});

describe('andesRenderTemplate: formatters and options', () => {
  it('chains formatters with arguments that are paths', () => {
    expect(
      text(
        "{{ user.name | upper | truncate:2:'.' }} {{ items[0].price | currency:cur }}",
        { ...data, cur: 'EUR' },
      ),
    ).toBe('A. €12.50');
  });

  it('uses custom formatters, as functions or definitions, and replaces built-ins', () => {
    const formatters = {
      shout: (value: unknown) => `${String(value)}!`,
      upper: { format: () => 'replaced' },
    };
    expect(
      text('{{ user.name | shout }} {{ user.name | upper }}', data, {
        formatters,
      }),
    ).toBe('Ana! replaced');
  });

  it('throws for an unknown formatter with its position', () => {
    expect(() => text('{{ a | nope }}', { a: 1 })).toThrow(
      /Unknown formatter "nope" \(1:4\)/,
    );
  });

  it('uses the locale, the currency and the time zone', () => {
    const options = {
      locale: 'es-PE',
      currency: 'PEN',
      timeZone: 'America/Lima',
    };
    const out = text(
      '{{ n | number }}|{{ n | currency }}|{{ d | time }}',
      { n: 1234.5, d: '2026-03-14T15:30:00Z' },
      options,
    );
    const time = new Intl.DateTimeFormat('es-PE', {
      timeStyle: 'short',
      timeZone: 'America/Lima',
    }).format(new Date('2026-03-14T15:30:00Z'));
    expect(time).toContain('10:30');
    expect(out).toBe(
      `1,234.5|${new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(1234.5)}|${time}`,
    );
  });

  it('writes trusted HTML from andesMarkSafeHtml without escaping in HTML text', () => {
    const formatters = {
      bold: (value: unknown) => andesMarkSafeHtml(`<b>${String(value)}</b>`),
    };
    expect(
      andesRenderTemplate('{{ name | bold }}', { name: 'x' }, { formatters }),
    ).toBe('<b>x</b>');
  });
});

describe('andesRenderTemplate: limits', () => {
  it('stops at maxIterations', () => {
    const big = { rows: Array.from({ length: 50 }, (_, i) => i) };
    expect(() =>
      text('{{#each rows}}{{#each @root.rows}}.{{/each}}{{/each}}', big, {
        maxIterations: 1000,
      }),
    ).toThrow(/maxIterations/);
  });

  it('stops at maxOutputSize', () => {
    expect(() =>
      text(
        '{{#each rows}}{{ @root.long }}{{/each}}',
        { rows: [1, 2, 3], long: 'x'.repeat(400) },
        { maxOutputSize: 1000 },
      ),
    ).toThrow(/maxOutputSize/);
  });

  it('stops at maxDepth', () => {
    const nested = '{{#if a}}'.repeat(10) + 'x' + '{{/if}}'.repeat(10);
    expect(text(nested, { a: true }, { maxDepth: 10 })).toBe('x');
    expect(() => text(nested, { a: true }, { maxDepth: 9 })).toThrow(
      AndesTemplateLimitError,
    );
  });

  it('renders a large list quickly', () => {
    const rows = Array.from({ length: 5000 }, (_, i) => ({
      id: i,
      name: `Row ${i}`,
      price: i * 1.5,
    }));
    const started = performance.now();
    const out = andesRenderTemplate(
      '{{#each rows as r}}<tr><td>{{ r.id }}</td><td>{{ r.name }}</td><td>{{ r.price | number:2 }}</td></tr>{{/each}}',
      { rows },
    );
    expect(out.length).toBeGreaterThan(100_000);
    expect(performance.now() - started).toBeLessThan(2000);
  });
});
