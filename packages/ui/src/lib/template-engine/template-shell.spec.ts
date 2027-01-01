import { describe, expect, it } from 'vitest';

import {
  andesEmailDocument,
  andesPageContent,
  andesPrintDocument,
} from './template-shell';

describe('andesEmailDocument', () => {
  const parts = {
    lang: 'es',
    dir: 'ltr' as const,
    title: 'Aviso',
    background: '#eeeeee',
    width: 540,
    column: 'style="width:100%;max-width:540px"',
    rows: '<tr><td>Body</td></tr>',
  };

  it('puts the rows in a centred column, fixed in width where max-width is ignored', () => {
    const html = andesEmailDocument(parts);

    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toContain('<html lang="es" dir="ltr"');
    expect(html).toContain('<title>Aviso</title>');
    expect(html).toContain(
      '<!--[if mso]><table role="presentation" width="540"',
    );
    expect(html).toContain('<tr><td>Body</td></tr>');
  });

  it('hides the preview text in the message and writes it only when there is one', () => {
    expect(andesEmailDocument({ ...parts, preheader: 'Read me' })).toMatch(
      /<div style="display:none;max-height:0;overflow:hidden;[^"]*">Read me/,
    );
    expect(andesEmailDocument(parts)).not.toContain('display:none');
  });
});

describe('andesPrintDocument', () => {
  const parts = {
    lang: 'en',
    dir: 'ltr' as const,
    title: 'Report',
    css: '@page{size:A4}',
    body: '<p>Body</p>',
    gap: '6mm',
  };

  it('repeats a header and a footer on every page through table groups', () => {
    const html = andesPrintDocument({ ...parts, header: 'Top', footer: 'End' });

    expect(html).toContain(
      '<thead><tr><td><div class="andes-doc-header">Top</div></td></tr></thead>',
    );
    expect(html).toContain(
      '<tfoot><tr><td><div class="andes-doc-footer">End</div></td></tr></tfoot>',
    );
    expect(html).toContain('.andes-doc-header { padding-bottom: 6mm; }');
    expect(html).toContain('thead { display: table-header-group; }');
  });

  it('adds no frame to a page without a header or a footer', () => {
    expect(andesPrintDocument(parts)).not.toContain('andes-doc-frame"');
  });
});

describe('andesPageContent', () => {
  it('turns the page placeholders into counters', () => {
    expect(andesPageContent('Page {page} of {pages}')).toBe(
      '"Page " counter(page) " of " counter(pages)',
    );
  });

  it('cannot close the style element or the string it is written in', () => {
    expect(andesPageContent('a"</style>\n')).toBe('"a\\"\\3c /style> "');
  });
});
