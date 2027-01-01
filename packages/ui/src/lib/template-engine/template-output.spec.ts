import { describe, expect, it } from 'vitest';

import {
  andesDecodeHtmlEntities,
  andesHtmlToText,
  andesInlineStyles,
  andesScanHtmlTag,
} from './template-html';
import {
  andesRenderDocument,
  andesRenderDocumentWith,
  andesRenderEmailHtml,
  andesRenderHtml,
  andesRenderMarkdown,
  andesRenderNotification,
  andesRenderPlainText,
  type AndesTemplateOutputAdapter,
} from './template-output';
import type { AndesBrand } from './template-store';

const brand: AndesBrand = {
  name: 'Andes Coffee',
  logoUrl: 'https://cdn.example.com/logo.png',
  colors: { primary: '#0b6e4f' },
  footer: 'You get this email because you have an account.',
  address: 'Av. Larco 345, Lima',
  social: [{ label: 'Instagram', url: 'https://instagram.example.com/andes' }],
};

const options = {
  brand,
  now: '2026-03-14T15:30:00Z',
  system: { unsubscribeUrl: 'https://example.com/u?id=1' },
};

describe('andesHtmlToText', () => {
  it('turns HTML into readable text', () => {
    const html = `<html><head><title>T</title><style>p{}</style></head><body>
      <div style="display:none">preheader</div>
      <h1>Hello&nbsp;Ana</h1><p>Your   order is <b>ready</b>.<br>See below.</p>
      <ul><li>One</li><li>Two<ol><li>a</li><li>b</li></ol></li></ul>
      <table><tr><th>Item</th><th>Price</th></tr><tr><td>Coffee</td><td>S/ 12.50</td></tr></table>
      <p><a href="https://shop.test/o/1">Track it</a> or <a href="mailto:help@shop.test">help@shop.test</a> <a href="#x">skip</a></p>
      <img src="x.png" alt="Logo"><hr><pre>  keep
  spaces</pre><script>alert(1)</script><!-- note -->
    </body></html>`;
    expect(andesHtmlToText(html)).toBe(
      [
        'Hello Ana',
        '',
        'Your order is ready.',
        'See below.',
        '',
        '- One',
        '- Two',
        '  1. a',
        '  2. b',
        '',
        'Item  Price',
        'Coffee  S/ 12.50',
        '',
        'Track it (https://shop.test/o/1) or help@shop.test skip',
        '',
        '[Logo]',
        '---',
        '',
        '  keep',
        '  spaces',
      ].join('\n'),
    );
  });

  it('can leave out link URLs and image alt text', () => {
    expect(
      andesHtmlToText('<a href="https://a.test">A</a> <img alt="I">', {
        linkUrls: false,
        imageAlt: false,
      }),
    ).toBe('A');
  });

  it('decodes entities and scans tags', () => {
    expect(andesDecodeHtmlEntities('&lt;&#65;&#x42;&amp;&unknown;&')).toBe(
      '<AB&&unknown;&',
    );
    expect(andesScanHtmlTag('<a href="x" data-y=z disabled>', 0)).toMatchObject(
      {
        name: 'a',
        attributes: [
          { name: 'href', value: 'x' },
          { name: 'data-y', value: 'z' },
          { name: 'disabled', value: null },
        ],
      },
    );
    expect(andesScanHtmlTag('< a>', 0)).toBeNull();
  });
});

describe('andesInlineStyles', () => {
  it('writes map rules before the element style, tag rules before class rules', () => {
    const out = andesInlineStyles(
      '<p class="lead x">a</p><a class="button" style="color: red">b</a><style>p{}</style>',
      {
        p: 'margin: 0',
        '.lead': { 'font-size': '18px' },
        'a.button': 'color: blue; padding: 4px',
      },
    );
    expect(out).toBe(
      '<p class="lead x" style="margin: 0; font-size: 18px">a</p><a class="button" style="color: blue; padding: 4px; color: red">b</a><style>p{}</style>',
    );
  });
});

describe('simple outputs', () => {
  it('render HTML, plain text and Markdown with brand and system values', () => {
    expect(
      andesRenderHtml(
        '<p>{{ brand.name }} © {{ system.year }} {{ v }}</p>',
        { v: '<x>' },
        options,
      ),
    ).toBe('<p>Andes Coffee © 2026 &lt;x&gt;</p>');
    expect(
      andesRenderPlainText(
        '{{ v }} from {{ brand.name }}',
        { v: '<x>' },
        options,
      ),
    ).toBe('<x> from Andes Coffee');
    expect(andesRenderMarkdown('# {{ v }}', { v: '*hi*' }, options)).toBe(
      '# \\*hi\\*',
    );
  });

  it('never lets data replace brand or system', () => {
    expect(
      andesRenderPlainText(
        '{{ brand.name }}|{{ system.unsubscribeUrl }}',
        { brand: { name: 'Fake' }, system: { unsubscribeUrl: 'x' } },
        options,
      ),
    ).toBe('Andes Coffee|https://example.com/u?id=1');
  });
});

describe('andesRenderEmailHtml', () => {
  const template = {
    subject: 'Your order {{ order.id }} is on its way, {{ user.name }}',
    preheader: 'Arrives {{ order.eta | date:"long" }}',
    body: `<h1>Hi {{ user.name }}</h1>
<p>Thanks for your order.</p>
<p><a class="button" href="/orders/{{ order.id }}">Track order</a></p>
<img src="/img/map.png">`,
  };
  const data = {
    user: { name: 'Ana <3' },
    order: { id: 'A-1', eta: '2026-03-16' },
  };

  it('renders the subject, preview text, branded layout and text alternative', () => {
    const email = andesRenderEmailHtml(template, data, {
      ...options,
      baseUrl: 'https://shop.example.com',
    });
    expect(email.subject).toBe('Your order A-1 is on its way, Ana <3');
    expect(email.preheader).toBe('Arrives March 16, 2026');
    expect(email.html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(email.html).toContain('<html lang="en" dir="ltr">');
    expect(email.html).toContain(
      '<title>Your order A-1 is on its way, Ana &lt;3</title>',
    );
    expect(email.html).toContain('role="presentation"');
    expect(email.html).toContain('max-width: 600px');
    expect(email.html).toContain('Hi Ana &lt;3');
    expect(email.html).toContain('href="https://shop.example.com/orders/A-1"');
    expect(email.html).toContain(
      'display: inline-block; padding: 12px 20px; border-radius: 6px; background-color: #0b6e4f',
    );
    expect(email.html).toContain('src="https://shop.example.com/img/map.png"');
    expect(email.html).toContain(
      'alt="" border="0" style="display: block; max-width: 100%',
    );
    expect(email.html).toContain('src="https://cdn.example.com/logo.png"');
    expect(email.html).toContain('Av. Larco 345, Lima');
    expect(email.html).toContain('href="https://instagram.example.com/andes"');
    expect(email.html).toContain('href="https://example.com/u?id=1"');
    expect(email.html).toContain('>Unsubscribe</a>');
    expect(email.text).toBe(
      [
        'Hi Ana <3',
        '',
        'Thanks for your order.',
        '',
        'Track order (https://shop.example.com/orders/A-1)',
        '',
        'You get this email because you have an account.',
        'Av. Larco 345, Lima',
        '',
        'Unsubscribe: https://example.com/u?id=1',
      ].join('\n'),
    );
    expect(email.missing).toEqual([]);
  });

  it('warns about images an email client would not show and localizes the layout', () => {
    const email = andesRenderEmailHtml(
      { body: '<img src="data:image/png;base64,AAAA" alt="x">' },
      {},
      { ...options, locale: 'ar' },
    );
    expect(email.warnings.map((w) => w.code)).toEqual(['email-image']);
    expect(email.html).toContain('<html lang="ar" dir="rtl">');
    expect(email.html).toContain('إلغاء الاشتراك');
  });

  it('sends the body alone with layout none and uses a text written by hand', () => {
    const email = andesRenderEmailHtml(
      { body: '<p>{{ a }}</p>', layout: 'none', text: 'A: {{ a }}' },
      { a: 1 },
      options,
    );
    expect(email.html).toBe(
      '<p style="margin: 0 0 16px; font-size: 16px; line-height: 24px; color: #1f2328">1</p>',
    );
    expect(email.text).toBe('A: 1');
  });
});

describe('andesRenderNotification', () => {
  it('renders every channel and merges the missing variables', () => {
    const result = andesRenderNotification(
      {
        email: {
          subject: 'Reset your password',
          body: '<p>Hi {{ user.name }}, <a href="{{ link }}">reset it</a>.</p>',
        },
        push: {
          title: 'Password reset for {{ user.name }}',
          body: '{{ long }}',
          url: '{{ link }}',
          imageUrl: '{{ bad }}',
        },
        inApp: {
          title: 'Security',
          body: '<b>{{ user.name }}</b> asked for a reset {{ when }}',
          actionUrl: '{{ link }}',
          actionLabel: 'Reset',
        },
      },
      {
        user: { name: 'Ana' },
        link: 'https://example.com/reset?t=1',
        long: 'x'.repeat(300),
        bad: 'javascript:alert(1)',
      },
      options,
    );
    expect(result.subject).toBe('Reset your password');
    expect(result.html).toContain('href="https://example.com/reset?t=1"');
    expect(result.text).toContain(
      'Hi Ana, reset it (https://example.com/reset?t=1).',
    );
    expect(result.push).toEqual({
      title: 'Password reset for Ana',
      body: `${'x'.repeat(239)}…`,
      url: 'https://example.com/reset?t=1',
      imageUrl: '',
    });
    expect(result.inApp).toEqual({
      title: 'Security',
      html: '<b>Ana</b> asked for a reset ',
      text: 'Ana asked for a reset',
      actionUrl: 'https://example.com/reset?t=1',
      actionLabel: 'Reset',
      avatarUrl: '',
    });
    expect(result.missing).toEqual(['when']);
  });

  it('renders a text-only channel and leaves undefined channels null', () => {
    const result = andesRenderNotification(
      { text: 'Code: {{ code }}' },
      { code: '<123>' },
      options,
    );
    expect(result).toMatchObject({
      text: 'Code: <123>',
      push: null,
      inApp: null,
      html: '',
    });
  });
});

describe('andesRenderDocument', () => {
  const template = {
    title: 'Invoice {{ invoice.number }}',
    header: '<strong>{{ brand.name }}</strong>',
    footer: '{{ brand.address }}',
    body: '<table class="data"><thead><tr><th>Item</th></tr></thead><tbody>{{#each invoice.lines as l}}<tr><td>{{ l }}</td></tr>{{/each}}</tbody></table><div class="page-break"></div>',
    page: {
      size: 'letter' as const,
      orientation: 'landscape' as const,
      margin: { top: '20mm', left: 'bad;value' },
    },
    pageNumbers: 'Page {page} of {pages}',
    css: '.x { color: red } </style><script>',
  };

  it('writes print-ready HTML with page CSS, repeated header and footer and page numbers', () => {
    const doc = andesRenderDocument(
      template,
      { invoice: { number: 'F-1', lines: ['<a>', 'b'] } },
      { ...options, locale: 'es-PE' },
    );
    expect(doc.title).toBe('Invoice F-1');
    expect(doc.html).toContain('<html lang="es-PE" dir="ltr">');
    expect(doc.html).toContain('<title>Invoice F-1</title>');
    expect(doc.html).toContain(
      '@page { size: letter landscape; margin: 20mm 16mm 16mm 16mm;',
    );
    expect(doc.html).toContain(
      '@bottom-center { content: "Page " counter(page) " of " counter(pages);',
    );
    expect(doc.html).toContain('thead { display: table-header-group; }');
    expect(doc.html).toContain('.page-break { break-after: page; }');
    expect(doc.html).toContain(
      '<thead><tr><td><div class="andes-doc-header"><strong>Andes Coffee</strong></div></td></tr></thead>',
    );
    expect(doc.html).toContain(
      '<tfoot><tr><td><div class="andes-doc-footer">Av. Larco 345, Lima</div></td></tr></tfoot>',
    );
    expect(doc.html).toContain('<td>&lt;a&gt;</td>');
    expect(doc.html).toContain('width: 11in;');
    expect(doc.html).not.toContain('</style><script>');
  });

  it('defaults to A4 portrait without a frame when there is no header or footer', () => {
    const doc = andesRenderDocument({ body: '<p>x</p>' }, {}, { locale: 'ar' });
    expect(doc.html).toContain('size: A4 portrait; margin: 18mm 16mm;');
    expect(doc.html).toContain('dir="rtl"');
    expect(doc.html).not.toContain('andes-doc-frame"');
    expect(doc.html).not.toContain('@bottom-center');
  });

  it('keeps page number text from closing the style element', () => {
    const doc = andesRenderDocument(
      { body: '<p>x</p>', pageNumbers: '</style><script>{page}' },
      {},
      options,
    );

    expect(doc.html).not.toContain('</style><script>');
  });

  it('hands the document to an output adapter', async () => {
    const adapter: AndesTemplateOutputAdapter<{ name: string; bytes: number }> =
      {
        id: 'html-file',
        mediaType: 'text/html',
        extension: 'html',
        convert: (document) => ({
          name: `${document.title}.html`,
          bytes: document.html.length + document.text.length * 0,
        }),
      };
    const { output, document } = await andesRenderDocumentWith(
      adapter,
      { title: 'Report', body: '<p>{{ brand.name }}</p>' },
      {},
      options,
    );
    expect(output.name).toBe('Report.html');
    expect(output.bytes).toBe(document.html.length);
  });
});
