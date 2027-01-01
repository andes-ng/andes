import { describe, expect, it } from 'vitest';

import {
  andesEscapeAttribute,
  andesEscapeHtml,
  andesEscapeMarkdown,
  andesIsSafeCssValue,
  andesIsSafeImageUrl,
  andesIsSafeUrl,
  ANDES_TEMPLATE_BLOCKED_URL,
  AndesTemplateHtmlTracker,
} from './template-escape';
import { andesParseTemplate } from './template-parser';
import {
  andesReadTemplateProperty,
  andesRenderTemplate,
  andesRenderTemplateDetailed,
} from './template-render';

const XSS = [
  '<script>alert(1)</script>',
  '"><img src=x onerror=alert(1)>',
  "' onmouseover='alert(1)",
  '`${alert(1)}`',
  '</title><script>alert(1)</script>',
  '--><script>alert(1)</script>',
];

describe('contextual escaping in HTML', () => {
  it.each(XSS)('keeps %s inert in text', (payload) => {
    const out = andesRenderTemplate('<p>{{ v }}</p>', { v: payload });
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<img');
    expect(out).toBe(`<p>${andesEscapeHtml(payload)}</p>`);
  });

  it.each(XSS)('keeps %s inside a quoted attribute', (payload) => {
    const out = andesRenderTemplate(
      '<div title="{{ v }}" data-x=\'{{ v }}\'>x</div>',
      { v: payload },
    );
    expect(out).not.toContain('"><');
    expect(out.split('"').length).toBe(3);
    expect(out).toContain(`title="${andesEscapeHtml(payload)}"`);
  });

  it('escapes an unquoted attribute so data cannot add attributes', () => {
    const out = andesRenderTemplate('<div class={{ v }}>x</div>', {
      v: 'a onclick=alert(1)',
    });
    expect(out).toBe(
      '<div class=a&#x20;onclick&#x3d;alert&#x28;1&#x29;>x</div>',
    );
  });

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
  ])('blocks %j at the start of href', (url) => {
    const result = andesRenderTemplateDetailed('<a href="{{ url }}">x</a>', {
      url,
    });
    expect(result.output).toBe(`<a href="${ANDES_TEMPLATE_BLOCKED_URL}">x</a>`);
    expect(result.warnings[0]).toMatchObject({ code: 'blocked-url' });
  });

  it('escapes an entity at the start of href into a harmless relative link', () => {
    const url = '&#106;avascript:alert(1)';

    const out = andesRenderTemplate('<a href="{{ url }}">x</a>', { url });

    expect(out).toBe(`<a href="${andesEscapeHtml(url)}">x</a>`);
  });

  it.each([
    'https://shop.test/a?b=1&c=2',
    'mailto:ana@example.com',
    'tel:+51987654321',
    '/orders/1',
    '#top',
    '?page=2',
  ])('allows %s in href', (url) => {
    expect(andesRenderTemplate('<a href="{{ url }}">x</a>', { url })).toBe(
      `<a href="${andesEscapeHtml(url)}">x</a>`,
    );
  });

  it('follows a custom URL policy', () => {
    const out = andesRenderTemplate(
      '<a href="{{ u }}">x</a>',
      { u: 'myapp://orders/1' },
      { urlPolicy: { allowedSchemes: ['https', 'myapp'] } },
    );
    expect(out).toBe('<a href="myapp://orders/1">x</a>');
  });

  it('encodes a value in the middle of a URL until the scheme is settled', () => {
    expect(
      andesRenderTemplate(
        '<a href="https://shop.test/search?q={{ q }}">x</a>',
        {
          q: 'a&b "c"',
        },
      ),
    ).toBe('<a href="https://shop.test/search?q=a&amp;b &quot;c&quot;">x</a>');
    // Two variables cannot build `javascript:` together.
    expect(
      andesRenderTemplate('<a href="{{ a }}{{ b }}">x</a>', {
        a: 'java',
        b: 'script:alert(1)',
      }),
    ).toBe(
      '<a href="javascriptscript%3Aalert(1)">x</a>'.replace(
        'javascriptscript',
        'javascript',
      ),
    );
  });

  it('checks images against the image policy', () => {
    const source = '<img src="{{ src }}" alt="">';
    expect(
      andesRenderTemplate(source, { src: 'https://cdn.test/logo.png' }),
    ).toContain('src="https://cdn.test/logo.png"');
    expect(
      andesRenderTemplate(source, { src: 'data:image/png;base64,AAAA' }),
    ).toContain('data:image/png;base64,AAAA');
    expect(
      andesRenderTemplate(source, { src: 'http://cdn.test/logo.png' }),
    ).toContain(ANDES_TEMPLATE_BLOCKED_URL);
    expect(
      andesRenderTemplate(source, { src: 'data:text/html;base64,AAAA' }),
    ).toContain(ANDES_TEMPLATE_BLOCKED_URL);
    expect(
      andesRenderTemplate(
        source,
        { src: 'https://evil.test/x.png' },
        { imagePolicy: { allowedHosts: ['cdn.test'] } },
      ),
    ).toContain(ANDES_TEMPLATE_BLOCKED_URL);
    expect(
      andesRenderTemplate(
        source,
        { src: 'https://img.cdn.test/x.png' },
        { imagePolicy: { allowedHosts: ['cdn.test'] } },
      ),
    ).toContain('https://img.cdn.test/x.png');
  });

  it('refuses values in event handlers and scripts', () => {
    const result = andesRenderTemplateDetailed(
      '<button onclick="go({{ id }})">x</button><script>var a = "{{ id }}";</script>',
      {
        id: '1);alert(1);(',
      },
    );
    expect(result.output).toBe(
      '<button onclick="go()">x</button><script>var a = "";</script>',
    );
    expect(result.warnings.map((w) => w.code)).toEqual([
      'unsafe-attribute',
      'unsafe-context',
    ]);
  });

  it('accepts plain CSS values and refuses ones that could break out', () => {
    const source =
      '<p style="color: {{ c }}">x</p><style>.a { color: {{ c }} }</style>';
    expect(andesRenderTemplate(source, { c: '#0a7' })).toBe(
      '<p style="color: #0a7">x</p><style>.a { color: #0a7 }</style>',
    );
    for (const c of [
      'red; position: fixed',
      'url(https://evil.test)',
      'expression(alert(1))',
      'red}</style><script>',
      '\\72 ed',
    ]) {
      const result = andesRenderTemplateDetailed(source, { c });
      expect(result.output).toBe(
        '<p style="color: ">x</p><style>.a { color:  }</style>',
      );
      expect(result.warnings).toHaveLength(2);
    }
  });

  it('escapes inside comments and title, and refuses values as attribute names', () => {
    expect(
      andesRenderTemplate('<!-- {{ v }} --><title>{{ v }}</title>', {
        v: '--><b>',
      }),
    ).toBe('<!-- --&gt;&lt;b&gt; --><title>--&gt;&lt;b&gt;</title>');
    expect(andesRenderTemplate('<input {{ attr }}>', { attr: 'checked' })).toBe(
      '<input checked>',
    );
    expect(
      andesRenderTemplate('<input {{ attr }}>', { attr: 'onfocus=alert(1)' }),
    ).toBe('<input >');
  });

  it('writes raw output as is, unless allowRaw is off', () => {
    expect(andesRenderTemplate('{{{ h }}}', { h: '<b>x</b>' })).toBe(
      '<b>x</b>',
    );
    expect(
      andesRenderTemplate('{{{ h }}}', { h: '<b>x</b>' }, { allowRaw: false }),
    ).toBe('&lt;b&gt;x&lt;/b&gt;');
  });

  it('tracks the context after trusted raw HTML', () => {
    expect(
      andesRenderTemplate('{{{ open }}}{{ v }}">', {
        open: '<a title="',
        v: '"><x>',
      }),
    ).toBe('<a title="&quot;&gt;&lt;x&gt;">');
  });
});

describe('other escape modes', () => {
  it('escapes for one attribute, a URL part, Markdown and plain text', () => {
    expect(
      andesRenderTemplate('{{ v }}', { v: '"<>' }, { escape: 'attr' }),
    ).toBe('&quot;&lt;&gt;');
    expect(
      andesRenderTemplate('q={{ v }}', { v: 'a b&c' }, { escape: 'url' }),
    ).toBe('q=a%20b%26c');
    expect(
      andesRenderTemplate(
        '**{{ v }}**',
        { v: '[x](javascript:alert(1)) *y*' },
        { escape: 'markdown' },
      ),
    ).toBe('**\\[x\\]\\(javascript:alert\\(1\\)\\) \\*y\\***');
    expect(
      andesRenderTemplate(
        '{{ v }}',
        { v: 'a\u0000b\u202ec\nd' },
        { escape: 'text' },
      ),
    ).toBe('abc\nd');
    expect(
      andesRenderTemplate('{{ v }}', { v: '<b>' }, { escape: 'none' }),
    ).toBe('<b>');
  });

  it('has escapers that stand on their own', () => {
    expect(andesEscapeHtml(`&<>"'\``)).toBe('&amp;&lt;&gt;&quot;&#39;&#96;');
    expect(andesEscapeAttribute('a b', false)).toBe('a&#x20;b');
    expect(andesEscapeMarkdown('_x_')).toBe('\\_x\\_');
    expect(andesIsSafeUrl('')).toBe(false);
    expect(andesIsSafeUrl('/a', { allowRelative: false })).toBe(false);
    expect(andesIsSafeImageUrl('/a.png', { allowRelative: false })).toBe(false);
    expect(
      andesIsSafeImageUrl('http://a.test/x.png', { requireHttps: false }),
    ).toBe(true);
    expect(
      andesIsSafeImageUrl('data:image/png;base64,A', {
        allowDataImages: false,
      }),
    ).toBe(false);
    expect(andesIsSafeCssValue("'Inter', sans-serif")).toBe(true);
  });

  it('tracks HTML contexts', () => {
    const tracker = new AndesTemplateHtmlTracker();
    tracker.feed('<!DOCTYPE html><a class=x href="');
    expect(tracker.context).toMatchObject({
      kind: 'attr',
      name: 'href',
      quote: '"',
      atStart: true,
    });
    tracker.feed('/x" ');
    expect(tracker.context).toMatchObject({ kind: 'tag', tag: 'a' });
    tracker.feed('>');
    expect(tracker.context).toEqual({ kind: 'text' });
    tracker.feed('<script type="module">if (a < b) {');
    expect(tracker.context).toEqual({ kind: 'script' });
    tracker.feed('}</script><p>');
    expect(tracker.context).toEqual({ kind: 'text' });
  });
});

describe('prototype pollution and property access', () => {
  it('refuses forbidden keys when parsing', () => {
    for (const source of [
      '{{ __proto__ }}',
      '{{ a.constructor.name }}',
      "{{ a['prototype'] }}",
      '{{#each __proto__}}{{/each}}',
      '{{#each xs as constructor}}{{/each}}',
    ]) {
      expect(
        andesParseTemplate(source, { tolerant: true }).errors.length,
      ).toBeGreaterThan(0);
    }
  });

  it('reads own properties only', () => {
    const data = JSON.parse('{"__proto__": {"polluted": "yes"}, "a": 1}');
    expect(andesReadTemplateProperty(data, '__proto__')).toBeUndefined();
    expect(andesReadTemplateProperty({}, 'toString')).toBeUndefined();
    expect(andesReadTemplateProperty({}, 'hasOwnProperty')).toBeUndefined();
    expect(andesReadTemplateProperty([1, 2], 'map')).toBeUndefined();
    expect(andesReadTemplateProperty('abc', 'toUpperCase')).toBeUndefined();
    expect(andesReadTemplateProperty(new Map([['k', 1]]), 'k')).toBe(1);
    expect(
      andesRenderTemplate('{{ toString }}{{ a.valueOf }}{{ polluted }}', data),
    ).toBe('');
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('skips forbidden keys when looping over an object', () => {
    const data = JSON.parse('{"o": {"__proto__": 1, "a": 2}}');
    expect(
      andesRenderTemplate('{{#each o as v, k}}{{ k }}{{/each}}', data),
    ).toBe('a');
  });

  it('never calls functions found in data', () => {
    let called = false;
    const data = {
      f: () => {
        called = true;
        return 'x';
      },
    };
    andesRenderTemplate('{{ f }}{{#if f}}{{/if}}{{ f | upper }}', data);
    expect(called).toBe(false);
  });
});
