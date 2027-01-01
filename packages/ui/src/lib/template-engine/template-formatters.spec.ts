import { describe, expect, it } from 'vitest';

import {
  ANDES_TEMPLATE_BUILTIN_FORMATTERS,
  andesTemplateFormatterDefinition,
  andesTemplateValueToString,
  andesToTemplateDate,
} from './template-formatters';
import {
  andesRenderTemplate,
  type AndesTemplateEngineRenderOptions,
} from './template-render';

const NOW = '2026-03-14T15:30:00Z';

const fmt = (
  source: string,
  data: unknown = {},
  options: AndesTemplateEngineRenderOptions = {},
) =>
  andesRenderTemplate(source, data, {
    escape: 'text',
    now: NOW,
    timeZone: 'UTC',
    ...options,
  });

const intl = {
  number: (locale: string, value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options).format(value),
  date: (locale: string, value: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(
      value,
    ),
};

describe('text formatters', () => {
  it.each([
    ["{{ 'hola' | upper }}", 'HOLA'],
    ["{{ 'HOLA' | lower }}", 'hola'],
    ["{{ 'élan vital' | capitalize }}", 'Élan vital'],
    ["{{ 'ana maría TORRES' | titleCase }}", 'Ana María Torres'],
    ["{{ '  x  ' | trim }}", 'x'],
    ["{{ 'abcdefghij' | truncate:5 }}", 'abcd…'],
    ["{{ 'abcdefghij' | truncate:6:'...' }}", 'abc...'],
    ["{{ 'abc' | truncate:5 }}", 'abc'],
    ["{{ '😀😀😀😀' | truncate:3 }}", '😀😀…'],
    ["{{ 'a-b-c' | replace:'-':'+' }}", 'a+b+c'],
    ["{{ 'Acme' | prefix:'at ' }}|{{ '' | prefix:'at ' }}", 'at Acme|'],
    ["{{ 'kg' | suffix:'.' }}", 'kg.'],
    ["{{ x | yesno:'Sí':'No' }}", 'No'],
    ["{{ 'line1\nline2' | stripTags }}", 'line1 line2'],
  ])('%s gives %s', (source, expected) => {
    expect(fmt(source, { x: false })).toBe(expected);
  });

  it('upper-cases by the rules of the locale', () => {
    expect(fmt("{{ 'istanbul' | upper }}", {}, { locale: 'tr' })).toBe(
      'İSTANBUL',
    );
  });
});

describe('number formatters by locale', () => {
  it.each(['en-US', 'es-PE', 'de-DE', 'ar-EG', 'fr-FR'])(
    'formats numbers, money and percentages in %s',
    (locale) => {
      const out = fmt(
        "{{ n | number }}|{{ n | number:2 }}|{{ n | currency:'USD' }}|{{ n | currency:'EUR':'code' }}|{{ r | percent }}|{{ r | percent:1 }}|{{ big | number:'compact' }}",
        { n: 1234.5, r: 0.256, big: 1_500_000 },
        { locale },
      );
      expect(out).toBe(
        [
          intl.number(locale, 1234.5),
          intl.number(locale, 1234.5, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
          intl.number(locale, 1234.5, { style: 'currency', currency: 'USD' }),
          intl.number(locale, 1234.5, {
            style: 'currency',
            currency: 'EUR',
            currencyDisplay: 'code',
          }),
          intl.number(locale, 0.256, {
            style: 'percent',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }),
          intl.number(locale, 0.256, {
            style: 'percent',
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }),
          intl.number(locale, 1_500_000, { notation: 'compact' }),
        ].join('|'),
      );
    },
  );

  it('uses the render currency when none is given and leaves non-numbers alone', () => {
    expect(
      fmt(
        '{{ n | currency }}',
        { n: 10 },
        { currency: 'PEN', locale: 'es-PE' },
      ),
    ).toBe(intl.number('es-PE', 10, { style: 'currency', currency: 'PEN' }));
    expect(
      fmt(
        "{{ 'abc' | number }}{{ '12' | number }}{{ 2.345 | round:2 }}{{ n | number:'integer' }}",
        { n: 3.7 },
      ),
    ).toBe('abc122.354');
  });
});

describe('date formatters', () => {
  const when = new Date(NOW);

  it.each(['en-US', 'es-PE', 'ar-EG', 'ja-JP'])(
    'formats dates and times in %s',
    (locale) => {
      const out = fmt(
        "{{ d | date }}|{{ d | date:'long' }}|{{ d | time }}|{{ d | datetime:'short':'short' }}",
        { d: NOW },
        { locale },
      );
      expect(out).toBe(
        [
          intl.date(locale, when, { dateStyle: 'medium' }),
          intl.date(locale, when, { dateStyle: 'long' }),
          intl.date(locale, when, { timeStyle: 'short' }),
          intl.date(locale, when, { dateStyle: 'short', timeStyle: 'short' }),
        ].join('|'),
      );
    },
  );

  it('keeps a date-only value on its calendar day in any time zone', () => {
    expect(
      fmt(
        "{{ d | date:'long' }}",
        { d: '2026-03-01' },
        { timeZone: 'America/Lima' },
      ),
    ).toBe('March 1, 2026');
    expect(fmt("{{ d | date:'iso' }}", { d: NOW })).toBe('2026-03-14');
  });

  it('accepts Date objects and epoch milliseconds', () => {
    expect(
      fmt("{{ a | date:'iso' }} {{ b | date:'iso' }}", {
        a: when,
        b: when.getTime(),
      }),
    ).toBe('2026-03-14 2026-03-14');
    expect(fmt('{{ x | date }}', { x: 'not a date' })).toBe('not a date');
  });

  it.each([
    ['2026-03-14T15:29:30Z', 'en', '30 seconds ago'],
    ['2026-03-14T18:30:00Z', 'en', 'in 3 hours'],
    ['2026-03-13T15:30:00Z', 'en', 'yesterday'],
    ['2026-03-17T15:30:00Z', 'es', 'dentro de 3 días'],
    ['2025-03-14T15:30:00Z', 'en', 'last year'],
  ])('relativeTime of %s in %s', (value, locale, expected) => {
    expect(fmt('{{ d | relativeTime }}', { d: value }, { locale })).toBe(
      expected,
    );
  });

  it('relativeTime takes a fixed unit', () => {
    expect(
      fmt("{{ d | relativeTime:'hour' }}", { d: '2026-03-15T15:30:00Z' }),
    ).toBe('in 24 hours');
  });
});

describe('list and plural formatters', () => {
  it.each([
    ['en', 'a, b, and c', 'a, b, or c'],
    ['es', 'a, b y c', 'a, b o c'],
  ])('lists in %s', (locale, and, or) => {
    expect(
      fmt(
        "{{ xs | list }}|{{ xs | list:'disjunction' }}",
        { xs: ['a', 'b', 'c'] },
        { locale },
      ),
    ).toBe(`${and}|${or}`);
  });

  it('joins, counts and picks items', () => {
    expect(
      fmt(
        "{{ xs | join }}|{{ xs | join:' / ' }}|{{ xs | length }}|{{ xs | first }}|{{ xs | last }}|{{ 'héllo' | length }}",
        { xs: ['a', 'b', 'c'] },
      ),
    ).toBe('a, b, c|a / b / c|3|a|c|5');
  });

  it('picks the plural form by the rules of the locale', () => {
    const source =
      "{{ n | plural:'# file':'# files':'# files (few)':'# files (many)' }}";
    expect(fmt(source, { n: 1 })).toBe('1 file');
    expect(fmt(source, { n: 1200 })).toBe('1,200 files');
    expect(fmt(source, { n: 3 }, { locale: 'pl' })).toBe('3 files (few)');
    expect(fmt(source, { n: 5 }, { locale: 'pl' })).toBe('5 files (many)');
    expect(
      fmt(
        "{{ n | plural:'# archivo':'# archivos' }}",
        { n: 0 },
        { locale: 'es' },
      ),
    ).toBe('0 archivos');
  });

  it('pluralizes a noun', () => {
    expect(
      fmt(
        "{{ a | pluralize:'seat' }}, {{ b | pluralize:'seat' }}, {{ c | pluralize:'person':'people' }}",
        { a: 1, b: 2, c: 3 },
      ),
    ).toBe('1 seat, 2 seats, 3 people');
  });
});

describe('other formatters', () => {
  it('writes JSON (escaped where it lands) and encodes URL parts', () => {
    expect(
      andesRenderTemplate('<pre>{{ o | json }}</pre>', { o: { a: '<b>' } }),
    ).toBe('<pre>{&quot;a&quot;:&quot;&lt;b&gt;&quot;}</pre>');
    expect(fmt('{{ o | json:2 }}', { o: [1] })).toBe('[\n  1\n]');
    expect(fmt('{{ q | url }}', { q: 'a b/c' })).toBe('a%20b%2Fc');
    expect(
      fmt('{{ u | safeUrl }}|{{ v | safeUrl }}', {
        u: 'https://a.test',
        v: 'javascript:x',
      }),
    ).toBe('https://a.test|');
  });

  it('turns line breaks into <br> after escaping', () => {
    expect(andesRenderTemplate('{{ t | nl2br }}', { t: '<a>\r\nb' })).toBe(
      '&lt;a&gt;<br>b',
    );
    expect(andesRenderTemplate('{{ t | escape }}', { t: '<a>' })).toBe(
      '&lt;a&gt;',
    );
  });

  it('describes every built-in for pickers and validation', () => {
    for (const [name, formatter] of Object.entries(
      ANDES_TEMPLATE_BUILTIN_FORMATTERS,
    )) {
      const definition = andesTemplateFormatterDefinition(formatter);
      expect(definition.description, name).toBeTruthy();
      expect(typeof definition.format).toBe('function');
    }
  });

  it('converts values to text and dates', () => {
    expect(andesTemplateValueToString(undefined)).toBe('');
    expect(andesTemplateValueToString(new Date(NOW))).toBe(
      '2026-03-14T15:30:00.000Z',
    );
    expect(andesTemplateValueToString(10n)).toBe('10');
    expect(andesToTemplateDate('')).toBeNull();
    expect(andesToTemplateDate(new Date('x'))).toBeNull();
  });
});
