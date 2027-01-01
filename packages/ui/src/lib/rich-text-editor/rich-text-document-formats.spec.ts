import { makeTable } from './rich-text-document';
import {
  andesRichTextBrandTokens,
  andesRichTextEmailDarkRules,
  andesRichTextToEmailHtml,
  andesRichTextToInlineHtml,
  andesRichTextToPlainText,
  andesRichTextToPrintHtml,
} from './rich-text-export';
import {
  andesRichTextFromHtml,
  andesRichTextSanitizeHtml,
  andesRichTextToHtml,
} from './rich-text-html';
import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import {
  andesRichTextFromMarkdown,
  andesRichTextToMarkdown,
} from './rich-text-markdown';
import {
  AndesRichTextBlock,
  makeAtomRun,
  makeBlock,
  makeRun,
  runsTemplateText,
} from './rich-text-model';
import {
  andesTemplateEngineRenderer,
  andesTemplateSchema,
} from './rich-text-renderer';
import {
  andesRichTextSanitizeColor,
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeLink,
} from './rich-text-url';
import { present } from './present';
import { andesRenderDocument, andesRenderEmailHtml } from '../template-engine';

const chip = (path: string, extra = {}) =>
  makeAtomRun({ kind: 'variable', path, ...extra });

function sampleDocument(): AndesRichTextBlock[] {
  const table = makeTable(2, 2, true, [
    ['Item', 'Price'],
    ['', ''],
  ]).map((cell, i) =>
    i < 2
      ? cell
      : {
          ...cell,
          cell: { ...present(cell.cell), each: 'items as item' },
          runs: [
            chip(
              i === 2 ? 'item.name' : 'item.price',
              i === 3 ? { filters: "currency:'USD'" } : {},
            ),
          ],
        },
  );
  return [
    makeBlock(
      'heading',
      [makeRun('Hi '), chip('user.name', { fallback: 'there' })],
      { level: 1, align: 'center' },
    ),
    makeBlock('image', [], {
      image: {
        src: 'https://cdn.example/logo.png',
        alt: 'Logo',
        width: 120,
        align: 'center',
        caption: 'Our logo',
      },
    }),
    makeBlock('template', [], { template: { kind: 'if', expr: 'user.vip' } }),
    makeBlock('paragraph', [
      makeRun('VIP ', [], undefined, { color: '#b91c1c' }),
      makeRun('text', ['bold']),
    ]),
    makeBlock('template', [], { template: { kind: 'else' } }),
    makeBlock('paragraph', [makeRun('Regular')]),
    makeBlock('template', [], { template: { kind: 'end' } }),
    ...table,
    makeBlock('button', [], {
      button: { label: 'Open', href: '{{ links.open }}', align: 'center' },
    }),
    makeBlock('spacer', [], { height: 16 }),
    makeBlock('social', [], {
      social: [{ label: 'Site', href: 'https://example.com' }],
      align: 'center',
    }),
    makeBlock('page-break'),
    makeBlock('paragraph', [makeRun('End')]),
  ];
}

const shape = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map((b) =>
    [
      b.type,
      runsTemplateText(b.runs),
      b.align ?? '',
      b.template?.kind ?? '',
      b.cell?.each ?? '',
      b.image?.src ?? '',
      b.button?.href ?? '',
    ].join('|'),
  );

describe('document nodes in HTML', () => {
  it('writes variables as tokens and logic as comments', () => {
    const html = andesRichTextToHtml(sampleDocument());
    expect(html).toContain(
      '<h1 style="text-align:center">Hi {{ user.name ?? \'there\' }}</h1>',
    );
    expect(html).toContain('<!-- {{#if user.vip}} -->');
    expect(html).toContain('<!-- {{else}} -->');
    expect(html).toContain('<!-- {{/if}} -->');
    expect(html).toContain('<!-- {{#each items as item}} --><tr>');
    expect(html).toContain('<!-- {{/each}} -->');
    expect(html).toContain(
      '<figure data-align="center" style="text-align:center"><img src="https://cdn.example/logo.png" alt="Logo" width="120"><figcaption>Our logo</figcaption></figure>',
    );
    expect(html).toContain('<span style="color:#b91c1c">VIP </span>');
  });

  it('reads its own HTML back to the same document', () => {
    const blocks = sampleDocument();
    expect(shape(andesRichTextFromHtml(andesRichTextToHtml(blocks)))).toEqual(
      shape(blocks),
    );
  });

  it('refuses unsafe image sources, colours and links', () => {
    const clean = andesRichTextSanitizeHtml(
      '<img src="javascript:alert(1)"><img src="data:image/svg+xml;base64,PHN2Zz4="><p style="color:expression(alert(1))">a</p><img src="https://x.example/a.png" onerror="alert(1)" alt="ok">',
    );
    expect(clean).not.toMatch(/javascript|svg|expression|onerror/);
    expect(clean).toContain('src="https://x.example/a.png"');
  });

  it('keeps a template link and a cid image', () => {
    expect(andesRichTextSanitizeLink('{{ links.reset }}')).toBe(
      '{{ links.reset }}',
    );
    expect(andesRichTextSanitizeLink('{{ base }}/x y')).toBeNull();
    expect(andesRichTextSanitizeLink('javascript:{{x}}')).toBeNull();
    expect(andesRichTextSanitizeImageSrc('cid:logo@mail')).toBe(
      'cid:logo@mail',
    );
    expect(andesRichTextSanitizeImageSrc('data:image/png;base64,iVBOR=')).toBe(
      'data:image/png;base64,iVBOR=',
    );
    expect(
      andesRichTextSanitizeImageSrc('data:image/png;base64,<x>'),
    ).toBeNull();
    expect(andesRichTextSanitizeImageSrc('#top')).toBeNull();
    expect(andesRichTextSanitizeColor('rgb(255, 0, 16)')).toBe('#ff0010');
    expect(andesRichTextSanitizeColor('#ABC')).toBe('#aabbcc');
    expect(andesRichTextSanitizeColor('red;background:url(x)')).toBeNull();
  });
});

describe('document nodes in JSON and Markdown', () => {
  it('keeps typed nodes in JSON', () => {
    const json = andesRichTextToJson(sampleDocument());
    expect(present(json.blocks[0]).runs[1]).toEqual({
      type: 'variable',
      path: 'user.name',
      fallback: 'there',
    });
    expect(shape(andesRichTextFromJson(JSON.stringify(json)) ?? [])).toEqual(
      shape(sampleDocument()),
    );
  });

  it('drops broken typed nodes from stored JSON', () => {
    const blocks = andesRichTextFromJson({
      blocks: [
        {
          type: 'image',
          image: { src: 'javascript:alert(1)', alt: '' },
          runs: [],
        },
        {
          type: 'paragraph',
          runs: [{ type: 'variable', path: 'a b' }, { text: 'ok' }],
        },
        { type: 'template', template: { kind: 'loop' }, runs: [] },
      ],
    });
    expect(shape(blocks ?? [])).toEqual(['paragraph|ok|||||']);
  });

  it('writes tokens, images, tables and markers in Markdown and reads them back', () => {
    const markdown = andesRichTextToMarkdown(sampleDocument());
    expect(markdown).toContain("# Hi {{ user.name ?? 'there' }}");
    expect(markdown).toContain(
      '![Logo](https://cdn.example/logo.png "Our logo")',
    );
    expect(markdown).toContain('{{#each items as item}}\n| {{ item.name }} |');
    const back = andesRichTextFromMarkdown(markdown);
    expect(back.filter((b) => b.cell?.each)).toHaveLength(2);
    expect(back.find((b) => b.type === 'image')?.image?.caption).toBe(
      'Our logo',
    );
    expect(back.filter((b) => b.template).map((b) => b.template?.kind)).toEqual(
      ['if', 'else', 'end'],
    );
  });
});

describe('the template engine behind the editor', () => {
  it('merges values, conditions and repeated rows from the stored HTML', () => {
    const html = andesRichTextToHtml(sampleDocument());
    const merged = andesTemplateEngineRenderer.render(html, {
      user: { name: 'Ana <b>', vip: false },
      items: [
        { name: 'Tea', price: 3 },
        { name: 'Cake', price: 4.5 },
      ],
      links: { open: 'https://example.com/open' },
    });
    expect(merged).toContain('Hi Ana &lt;b&gt;');
    expect(merged).toContain('Regular');
    expect(merged).not.toContain('VIP');
    expect(merged).toContain('Tea');
    expect(merged).toContain('Cake');
    expect(merged).toContain('$4.50');
    const blocks = andesRichTextFromHtml(merged);
    expect(blocks.filter((b) => b.cell)).toHaveLength(6);
  });

  it('turns the catalogue into the engine schema', () => {
    const schema = andesTemplateSchema([
      {
        label: 'Order',
        children: [{ path: 'order.total', label: 'Total', type: 'currency' }],
      },
      {
        path: 'items',
        label: 'Items',
        type: 'list',
        children: [{ path: 'name', label: 'Name' }],
      },
    ]);
    expect(present(present(schema['order']).properties?.['total']).type).toBe(
      'number',
    );
    expect(
      present(present(schema['items']).items?.properties?.['name']).type,
    ).toBe('text');
    expect(
      andesTemplateEngineRenderer.variables?.(
        '{{ a.b }}{{#each items as i}}{{ i.name }}{{/each}}',
      ),
    ).toEqual(['a.b', 'items', 'items[].name']);
  });
});

describe('exports', () => {
  it('writes an email-safe message with inline styles and the brand', () => {
    const html = andesRichTextToEmailHtml(sampleDocument(), {
      brand: { colors: { primary: '#123456', background: '#eeeeee' } },
      preheader: 'Hello {{ user.name }}',
      title: 'Subject',
    });
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toContain('role="presentation"');
    expect(html).toContain('max-width:600px');
    expect(html).toContain('background-color:#eeeeee');
    expect(html).toContain('bgcolor="#123456"');
    expect(html).toContain('<!-- {{#each items as item}} --><tr>');
    expect(html).toContain('width="120"');
    expect(html).not.toContain('class="andes-rte');
    expect(html).not.toContain('var(--');
  });

  it('writes inline-styled HTML and a print page', () => {
    expect(andesRichTextToInlineHtml(sampleDocument())).toContain(
      'style="margin:0 0 16px',
    );
    const page = andesRichTextToPrintHtml(sampleDocument(), {
      page: {
        size: 'letter',
        orientation: 'landscape',
        footer: 'Page {page} of {pages}',
      },
    });
    expect(page).toContain('size:279.4mm 215.9mm');
    expect(page).toContain('counter(page)');
    expect(page).toContain('break-after:page');
  });

  it('writes a plain-text alternative', () => {
    const text = andesRichTextToPlainText(sampleDocument());
    expect(text).toContain("HI {{ USER.NAME ?? 'THERE' }}");
    expect(text).toContain('[Logo]');
    expect(text).toContain('OPEN: {{ links.open }}');
    expect(text).toContain('{{#each items as item}}');
  });

  it('falls back to calm defaults for a missing or broken brand', () => {
    const tokens = andesRichTextBrandTokens({
      colors: { primary: 'nope' },
      fonts: { body: '"><script>' },
    });
    expect(tokens.primary).toBe('#2563eb');
    expect(tokens.bodyFont).not.toContain('<');
  });
});

describe('email and print that survive limited clients', () => {
  const callout = makeBlock('paragraph', [makeRun('Payment received.')], {
    tone: 'success',
  });
  const darkDocument = () => [callout, ...sampleDocument()];

  it('writes a callout as a one-cell presentation table with a thin line', () => {
    const html = andesRichTextToEmailHtml([callout]);
    expect(html).toMatch(
      /<table role="presentation"[^>]*><tr><td class="andes-email-callout andes-email-callout-success" bgcolor="#f0fdf4" style="[^"]*padding:12px 16px[^"]*">/,
    );
    expect(html).toContain('border:1px solid #bbf7d0');
    expect(html).not.toContain('border-left');
  });

  it('rounds the frame of a table and draws each inner line once', () => {
    const html = andesRichTextToInlineHtml(sampleDocument());
    expect(html).toContain('border-collapse:separate;border-spacing:0');
    expect(html).toContain('border:1px solid #e5e7eb;border-radius:6px');
    expect(html).toContain('border-top-left-radius:5px');
    expect(html).toContain('border-bottom-right-radius:5px');
  });

  it('gives every light surface a dark one in dark mode', () => {
    const html = andesRichTextToEmailHtml(darkDocument(), { darkMode: true });
    const rules = andesRichTextEmailDarkRules();
    expect(html).toContain(`@media (prefers-color-scheme: dark){${rules}}`);
    expect(rules).toMatch(/\.andes-email-th\{background-color:#[0-9a-f]{6}/);
    expect(rules).toMatch(
      /\.andes-email-callout-success\{background-color:#[0-9a-f]{6}/,
    );
    expect(html).toContain('class="andes-email-th"');
  });

  const counted = makeBlock('paragraph', [
    makeRun('Page '),
    makeAtomRun({ kind: 'variable', path: 'system.page' }),
  ]);
  const legal = makeBlock('paragraph', [makeRun('Legal notice')]);
  const brandLine = makeBlock('paragraph', [makeRun('Northwind')]);

  it('keeps the parts without a page number in the repeated table groups', () => {
    const page = andesRichTextToPrintHtml([callout], {
      header: [brandLine],
      footer: [legal, counted],
    });
    expect(page).toMatch(/<thead>.*Northwind.*<\/thead>/);
    expect(page).toMatch(/<tfoot>.*Legal notice.*<\/tfoot>/);
    expect(page).toContain('@bottom-center{content:"Page " counter(page)');
    expect(page).not.toContain('content:"Legal');
  });

  it('keeps the header visible with a first-page variant where margin boxes are missing', () => {
    const page = andesRichTextToPrintHtml([callout], {
      header: [brandLine],
      footer: [counted],
      firstHeader: [],
    });
    expect(page).toMatch(/<thead>.*Northwind.*<\/thead>/);
  });

  it('wraps the page and the email in the shells of the template engine', () => {
    const page = andesRichTextToPrintHtml([callout], { header: [brandLine] });
    const email = andesRichTextToEmailHtml([callout]);
    const rendered = andesRenderDocument({ header: 'x', body: '<p>y</p>' }, {});

    for (const html of [page, rendered.html]) {
      expect(html).toContain(
        '<table class="andes-doc-frame" role="presentation">',
      );
    }
    expect(email).toContain(
      '<!--[if mso]><table role="presentation" width="600"',
    );
    expect(andesRenderEmailHtml({ body: '<p>y</p>' }, {}).html).toContain(
      '<!--[if mso]><table role="presentation" width="600"',
    );
  });

  it('writes the first-page variant in the margin boxes where they exist', () => {
    const page = andesRichTextToPrintHtml([callout], {
      header: [brandLine],
      footer: [counted],
      firstHeader: [makeBlock('paragraph', [makeRun('Cover')])],
      marginBoxes: true,
    });
    expect(page).not.toContain('<thead>');
    expect(page).toContain('@page :first{@top-center{content:"Cover"');
  });
});

describe('merged cells and text sizes in the sent formats', () => {
  const blocks = andesRichTextFromHtml(
    '<table><tbody><tr><td colspan="2" rowspan="2"><span style="font-size:24px">Total</span></td><td>One</td></tr><tr><td>Two</td></tr></tbody></table>',
  );

  it.each([
    ['print', andesRichTextToPrintHtml(blocks)],
    ['email', andesRichTextToEmailHtml(blocks)],
  ])('keeps the merged cell and its text size in %s', (_name, html) => {
    expect(html).toContain('colspan="2"');
    expect(html).toContain('rowspan="2"');
    expect(html).toContain('font-size:24px');
  });
});
