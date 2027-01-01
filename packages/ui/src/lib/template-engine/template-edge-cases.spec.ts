import { describe, expect, it } from 'vitest';

import {
  andesEscapeMarkdown,
  andesIsSafeImageUrl,
  andesIsSafeUrl,
  andesMarkSafeHtml,
} from './template-escape';
import {
  andesInlineStyles,
  andesHtmlToText,
  andesRewriteHtmlTags,
  andesScanHtmlTag,
  printHtmlTag,
  setHtmlAttribute,
} from './template-html';
import { andesParseTemplate } from './template-parser';
import {
  andesRenderTemplate,
  andesRenderTemplateDetailed,
  type AndesTemplateEngineRenderOptions,
} from './template-render';

const run = (
  source: string,
  data: unknown = {},
  options: AndesTemplateEngineRenderOptions = {},
) =>
  andesRenderTemplate(source, data, {
    escape: 'text',
    locale: 'en-US',
    ...options,
  });

const failure = (source: string): string => {
  try {
    andesParseTemplate(source);
  } catch (error) {
    return (error as Error).message;
  }
  return '';
};

describe('values that a formatter cannot use', () => {
  it.each([
    ['{{ x | number }}', { x: 'soon' }, 'soon'],
    ['{{ x | currency }}', { x: 'free' }, 'free'],
    ['{{ x | percent }}', { x: 'half' }, 'half'],
    ['{{ x | round }}', { x: 'no' }, 'no'],
    ['{{ x | date }}', { x: 'later' }, 'later'],
    ['{{ x | date:"iso" }}', { x: 'later' }, 'later'],
    ['{{ x | time }}', { x: '  ' }, '  '],
    ['{{ x | relativeTime }}', { x: 'later' }, 'later'],
    ['{{ x | prefix:"at " }}', { x: '' }, ''],
    ['{{ x | suffix:"!" }}', { x: '' }, ''],
    ['{{ x | first }}', { x: 7 }, '7'],
    ['{{ x | last }}', { x: 7 }, '7'],
    ['{{ x | length }}', { x: 7 }, '0'],
    ['{{ x | join }}', { x: null }, ''],
    ['{{ x | yesno }}', { x: [] }, 'no'],
  ])('%s writes the value as it is', (source, data, expected) => {
    expect(run(source, data)).toBe(expected);
  });

  it.each([
    ['{{ n | number:"integer" }}', { n: 12.7 }, '13'],
    ['{{ n | number:"compact" }}', { n: 1500 }, '1.5K'],
    ['{{ n | number:2 }}', { n: '3' }, '3.00'],
    ['{{ n | number }}', { n: 10n }, '10'],
    ['{{ n | currency:"USD":"code" }}', { n: 2 }, 'USD\u00a02.00'],
    ['{{ n | currency:"USD":"odd" }}', { n: 2 }, '$2.00'],
    ['{{ n | percent:1 }}', { n: 0.125 }, '12.5%'],
    ['{{ n | round:1 }}', { n: 2.25 }, '2.3'],
    ['{{ d | date:"iso" }}', { d: 0 }, '1970-01-01'],
    ['{{ d | date:"short" }}', { d: '2026-03-01' }, '3/1/26'],
    ['{{ d | date:"weird" }}', { d: '2026-03-01' }, 'Mar 1, 2026'],
    ['{{ t | truncate:10:"..." }}', { t: 'a long sentence' }, 'a long...'],
    ['{{ t | truncate }}', { t: 'short' }, 'short'],
    ['{{ l | list:"disjunction" }}', { l: ['a', 'b'] }, 'a or b'],
    ['{{ l | list:"unit":"narrow" }}', { l: ['a', 'b'] }, 'a b'],
    ['{{ l | first }}{{ l | last }}', { l: ['a', 'b'] }, 'ab'],
    ['{{ t | first }}{{ t | last }}', { t: 'xyz' }, 'xz'],
    ['{{ t | first }}', { t: '' }, ''],
    ['{{ o | length }}', { o: { a: 1, b: 2 } }, '2'],
    ['{{ n | plural:"# file":"# files" }}', { n: 'no' }, '0 files'],
    ['{{ n | pluralize:"box":"boxes" }}', { n: 2 }, '2 boxes'],
    ['{{ n | pluralize:"seat" }}', { n: 1 }, '1 seat'],
    ['{{ v | json }}', {}, ''],
    ['{{ v | json:2 }}', { v: [1] }, '[\n  1\n]'],
    ['{{ words | titleCase }}', { words: 'ana  torres' }, 'Ana  Torres'],
  ])('%s formats the value', (source, data, expected) => {
    expect(run(source, data)).toBe(expected);
  });

  it('writes nothing as JSON for a value that refers to itself', () => {
    const loop: Record<string, unknown> = {};
    loop['self'] = loop;

    expect(run('{{ v | json }}', { v: loop })).toBe('');
  });

  it('writes an invalid date as nothing', () => {
    expect(run('{{ d }}', { d: new Date('x') })).toBe('');
  });
});

describe('reading values', () => {
  it('reads maps, brackets, optional access and negative indexes', () => {
    const data = {
      m: new Map([['a', 1]]),
      list: ['x', 'y'],
      word: 'four',
    };

    expect(
      run(
        '{{ m.a }} {{ list[-1] }} {{ word.length }} {{ list.bad }}|{{ word.bad }}|{{ list?.[0] }} {{ m?.z }}',
        data,
      ),
    ).toBe('1 y 4 ||x ');
  });

  it('compares numbers with numeric text and null with a missing value', () => {
    const data = { n: 5, t: '5', none: null };

    expect(
      run(
        '{{#if n == t}}a{{/if}}{{#if t == n}}b{{/if}}{{#if none == missing}}c{{/if}}{{#if missing != none}}!{{else}}d{{/if}}',
        data,
      ),
    ).toBe('abcd');
  });

  it('orders only values of the same kind', () => {
    const data = {
      a: 'apple',
      b: 'pear',
      n: 2,
      d: new Date(0),
      e: new Date(9),
    };

    expect(
      run(
        '{{#if a < b}}1{{/if}}{{#if b >= a}}2{{/if}}{{#if n <= 2}}3{{/if}}{{#if d < e}}4{{/if}}{{#if a < n}}5{{/if}}',
        data,
      ),
    ).toBe('1234');
  });

  it('repeats over maps and objects, with the loop words', () => {
    expect(
      run(
        '{{#each m as v, k}}{{ @number }}:{{ k }}={{ v }}{{#if @last}}.{{else}},{{/if}}{{/each}}',
        { m: new Map([['x', 1]]) },
      ),
    ).toBe('1:x=1.');
    expect(
      run(
        '{{#each o}}{{ @key }}{{ this }}{{ @length }}{{ @first }}{{ @index }}{{/each}}',
        { o: { a: 1 } },
      ),
    ).toBe('a11true0');
    expect(run('{{ @index }}{{ @nothing }}', {})).toBe('');
    expect(run('{{#each d}}x{{else}}none{{/each}}', { d: new Date() })).toBe(
      'none',
    );
  });

  it('reaches the root from inside a block', () => {
    expect(
      run('{{#with user as u}}{{ @root.title }} {{ u.name }}{{/with}}', {
        title: 'T',
        user: { name: 'Ana' },
      }),
    ).toBe('T Ana');
  });

  it('gives a partial with a context only that context and the root', () => {
    expect(
      run(
        '{{> card user}}',
        { user: { name: 'Ana' }, site: 'A' },
        { partials: { card: '{{ name }}@{{ @root.site }}' } },
      ),
    ).toBe('Ana@A');
  });
});

describe('escaping by where a value lands', () => {
  it.each([
    ['none', '<a b>'],
    ['markdown', '\\<a b\\>'],
    ['url', '%3Ca%20b%3E'],
  ] as const)('escapes for %s', (escape, expected) => {
    expect(run('{{ v }}', { v: '<a b>' }, { escape })).toBe(expected);
  });

  it('writes safe HTML as it is and escapes the rest in html', () => {
    expect(
      run(
        '<p>{{ a }}</p><p>{{ b }}</p>',
        { a: andesMarkSafeHtml('<b>x</b>'), b: '<i>' },
        { escape: 'html' },
      ),
    ).toBe('<p><b>x</b></p><p>&lt;i&gt;</p>');
  });

  it('leaves out values in scripts and unsafe styles and warns', () => {
    const result = andesRenderTemplateDetailed(
      '<script>{{ v }}</script><style>a{color:{{ v }}}</style><{{ tag }} {{ name }}>',
      { v: 'red;}body{x:1', tag: 'b', name: 'on click' },
      { escape: 'html' },
    );

    expect(result.output).toContain('<script></script>');
    expect(result.output).toContain('color:}');
    expect(result.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining([
        'unsafe-context',
        'unsafe-css',
        'unsafe-attribute',
      ]),
    );
  });

  it('refuses addresses that could run code', () => {
    expect(andesIsSafeUrl('')).toBe(false);
    expect(andesIsSafeUrl('vbscript:x')).toBe(false);
    expect(andesIsSafeImageUrl('data:text/html,x')).toBe(false);
    expect(andesIsSafeImageUrl('')).toBe(false);
    expect(andesEscapeMarkdown('a*b')).toBe('a\\*b');
  });
});

describe('HTML helpers', () => {
  it('reads a tag with quoted, bare and valueless attributes, and writes it back', () => {
    const tag = andesScanHtmlTag('<input a="1" b=\'2\' c=3 d />', 0);

    expect(tag && printHtmlTag(tag)).toBe('<input a="1" b="2" c="3" d />');
    expect(andesScanHtmlTag('<1>', 0)).toBeNull();
    expect(andesScanHtmlTag('<a href="x"', 0)).toBeNull();
    expect(andesScanHtmlTag('<a ', 0)).toBeNull();
    const closing = andesScanHtmlTag('</P>', 0);
    expect(closing && printHtmlTag(closing)).toBe('</p>');
  });

  it('adds an attribute that was not there', () => {
    const out = andesRewriteHtmlTags('<p>x</p>', (tag) => {
      if (tag.closing) return undefined;
      setHtmlAttribute(tag, 'title', 'a"b');
      return printHtmlTag(tag);
    });

    expect(out).toBe('<p title="a&quot;b">x</p>');
  });

  it('turns lists, links, rules, breaks and images into readable text', () => {
    const text = andesHtmlToText(
      '<!DOCTYPE html><!-- note --><ul><li>one<ol><li>two</li></ol></li></ul><hr>' +
        '<p><a href="mailto:a@b.co">a@b.co</a> <a href="#x">here</a> <a href="https://e.co"></a>' +
        '<br><img alt="Logo"></p><div hidden>secret<div>more</div></div>' +
        '<span aria-hidden="true">no</span><script>x()</script><pre> a\n  b</pre>1 < 2',
      { imageAlt: true },
    );

    expect(text).toContain('- one');
    expect(text).toContain('1. two');
    expect(text).toContain('---');
    expect(text).toContain('a@b.co here');
    expect(text).toContain('https://e.co');
    expect(text).toContain('[Logo]');
    expect(text).toContain(' a\n  b');
    expect(text).toContain('1 < 2');
    expect(text).not.toContain('secret');
    expect(text).not.toContain('no\n');
    expect(text).not.toContain('x()');
  });

  it('inlines tag rules before class rules and keeps the element style last', () => {
    expect(
      andesInlineStyles('<p class="k" style="top:0;">x</p><i>y</i>', {
        'p.k': { color: 'red' },
        p: 'margin:0',
      }),
    ).toBe('<p class="k" style="margin:0; color: red; top:0">x</p><i>y</i>');
    expect(andesInlineStyles('<p>x</p>', {})).toBe('<p>x</p>');
  });
});

describe('what the template reader refuses', () => {
  it.each([
    ['{{ () }}', 'Expected an expression inside "()"'],
    ['{{ (a }}', 'Expected ")"'],
    ['{{ -a }}', 'Expected a number after "-"'],
    ['{{ each }}', ''],
    ['{{ a. }}', 'Expected a property name'],
    ['{{ a[b] }}', 'Expected a number or a quoted name inside "[]"'],
    ['{{ a[0 }}', 'Expected "]"'],
    ['{{ @ }}', 'Expected a name after "@"'],
    ['{{ "open }}', 'Unterminated string'],
    ['{{ a', 'Unclosed tag'],
    ['{{{ a', 'Unclosed tag'],
    ['{{!-- a', 'Unclosed comment'],
    ['{{! a', 'Unclosed comment'],
    ['{{  }}', 'Empty tag'],
    ['{{#nope}}', 'Unknown block'],
    ['{{#}}', 'Expected a block name'],
    ['{{#if}}', '"#if" needs an expression'],
    ['{{#if a as b}}{{/if}}', '"as" is only allowed'],
    ['{{#with a as b, c}}{{/with}}', 'Only #each takes a second name'],
    ['{{> }}', 'Expected a partial name'],
    ['{{> a;b }}', 'Invalid character'],
    ['{{#if a}}{{else when}}{{/if}}', 'Expected "if" or the end of the tag'],
    ['{{#if a}}{{else if}}{{/if}}', '"else if" needs a condition'],
  ])('%s', (source, message) => {
    expect(failure(source)).toContain(message);
  });

  it('reads negative literals, escaped quotes and dashed comments with trims', () => {
    expect(run('{{ -2 }} {{ "a\\"b\\n\\t" }} {{ null }}{{ false }}')).toBe(
      '-2 a"b\n\t false',
    );
    expect(run('a {{~!-- x --~}} b {{! y ~}} c {{& v }}{{ v["k"] }}')).toBe(
      'ab c ',
    );
  });
});
