import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import {
  andesRichTextDownloadFileName,
  andesRichTextDownloadHref,
} from './rich-text-download';
import type {
  AndesRichTextConverters,
  AndesRichTextDownloadRequest,
} from './rich-text-download';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextPage } from './rich-text-export';
import type {
  AndesRichTextMode,
  AndesRichTextToolbarItem,
} from './rich-text-editor-types';
import type { AndesTemplateRenderer } from './rich-text-renderer';
import type { AndesTemplateVariable } from './rich-text-template';

const VARIABLES: readonly AndesTemplateVariable[] = [
  { path: 'name', label: 'Name', type: 'text' },
];

interface Call {
  readonly request: AndesRichTextDownloadRequest;
  readonly signal: AbortSignal;
  resolve(result: Blob | string): void;
  reject(error: Error): void;
}

function fakeConverter() {
  const calls: Call[] = [];
  const convert = (
    request: AndesRichTextDownloadRequest,
    context: { readonly signal: AbortSignal },
  ) =>
    new Promise<Blob | string>((resolve, reject) => {
      calls.push({ request, signal: context.signal, resolve, reject });
    });
  return { calls, convert };
}

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Contract"
    locale="es-PE"
    [mode]="mode()"
    [(value)]="value"
    [toolbar]="toolbar()"
    [converters]="converters()"
    [page]="page()"
    [header]="header()"
    [footer]="footer()"
    [watermark]="watermark()"
    [emailSubject]="subject()"
    [variables]="variables()"
    [previewData]="previewData()"
    [readonly]="readonly()"
    [renderer]="renderer()"
    [differentFirstPage]="differentFirstPage()"
    firstPageHeader="<p>Cover</p>"
  />`,
})
class Host {
  readonly mode = signal<AndesRichTextMode>('document');
  readonly value = signal('<h1>Offer</h1><p>Hello</p>');
  readonly toolbar = signal<true | readonly AndesRichTextToolbarItem[]>(true);
  readonly converters = signal<AndesRichTextConverters | null>(null);
  readonly page = signal<AndesRichTextPage | null>(null);
  readonly header = signal('');
  readonly footer = signal('');
  readonly watermark = signal<string | undefined>(undefined);
  readonly subject = signal<string | undefined>(undefined);
  readonly variables = signal<readonly AndesTemplateVariable[] | null>(null);
  readonly previewData = signal<unknown>(undefined);
  readonly readonly = signal(false);
  readonly differentFirstPage = signal(false);
  readonly renderer = signal<AndesTemplateRenderer | undefined>(undefined);
}

async function setup(configure: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  configure(fixture.componentInstance);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    for (let i = 0; i < 3; i++) {
      fixture.detectChanges();
      await fixture.whenStable();
    }
  };
  await flush();
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const button = (name: string) =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (found) =>
        (found.getAttribute('aria-label') ?? found.textContent?.trim()) ===
        name,
    );
  const press = async (name: string) => {
    const found = button(name);
    expect(found, name).toBeDefined();
    found?.click();
    await flush();
  };
  const text = () => fixture.nativeElement.textContent as string;
  return {
    fixture,
    flush,
    editor,
    button,
    press,
    text,
    host: fixture.componentInstance,
  };
}

/** What the browser was asked to save: the anchor clicks, and the temporary addresses. */
function spyOnSaving() {
  const saved: { href: string; name: string; target: string }[] = [];
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      saved.push({
        href: this.getAttribute('href') ?? '',
        name: this.download,
        target: this.target,
      });
    });
  const created = vi
    .spyOn(URL, 'createObjectURL')
    .mockReturnValue('blob:https://app.test/1');
  const revoked = vi
    .spyOn(URL, 'revokeObjectURL')
    .mockImplementation(() => undefined);
  return { saved, click, created, revoked };
}

let originalMatchMedia: typeof window.matchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('rich text editor downloads', () => {
  it('offers no download until the application gives a converter', async () => {
    const { button } = await setup();
    expect(button('Download Word')).toBeUndefined();
    expect(button('Download PDF')).toBeUndefined();
  });

  it('offers only the formats the application can convert', async () => {
    const { convert } = fakeConverter();
    const { button } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    expect(button('Download PDF')).toBeDefined();
    expect(button('Download Word')).toBeUndefined();
  });

  it('leaves a toolbar the application spelled out as it is', async () => {
    const { convert } = fakeConverter();
    const { button } = await setup((host) => {
      host.converters.set({ pdf: convert, docx: convert });
      host.toolbar.set(['bold', 'downloadWord']);
    });
    expect(button('Download Word')).toBeDefined();
    expect(button('Download PDF')).toBeUndefined();
  });

  it('stays on in a read-only editor', async () => {
    const { convert } = fakeConverter();
    const { button } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.readonly.set(true);
    });
    expect(button('Download PDF')?.disabled).toBe(false);
  });

  it('hands the converter the document with its page, regions, mark and language', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.converters.set({ docx: convert });
      host.page.set({
        size: 'letter',
        orientation: 'landscape',
        margins: { top: 10, left: 30 },
      });
      host.header.set('<p>Andes Legal</p>');
      host.footer.set('<p>Page {{ system.page }} of {{ system.pages }}</p>');
      host.watermark.set('Draft');
    });
    await press('Download Word');

    const request = calls[0]?.request;
    expect(request).toMatchObject({
      format: 'docx',
      title: 'Offer',
      fileName: 'Offer.docx',
      lang: 'es-PE',
      watermark: ['Draft'],
      page: {
        width: 279.4,
        height: 215.9,
        orientation: 'landscape',
        margins: { top: 10, right: 20, bottom: 20, left: 30 },
      },
      firstPage: null,
    });
    expect(request?.html).toContain('<!DOCTYPE html>');
    expect(request?.html).toContain('size:279.4mm 215.9mm');
    expect(request?.html).toContain('Hello');
    // The regions travel apart, for the converter to repeat on every page.
    expect(request?.html).not.toContain('Andes Legal');
    expect(request?.header).toContain('Andes Legal');
    expect(request?.footer).toContain('{{ system.page }}');
    expect(request?.footer).toContain('{{ system.pages }}');
  });

  it('keeps merged cells, text sizes, page breaks and embedded images in a self-contained page', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.value.set(
        '<table><tr><td colspan="2">wide</td></tr><tr><td>a</td><td>b</td></tr></table>' +
          '<p><span style="font-size: 24px">big</span></p>' +
          '<div data-page-break></div>' +
          '<figure><img src="data:image/png;base64,AAAA" alt="seal"></figure>',
      );
    });
    await press('Download PDF');
    const html = calls[0]?.request.html ?? '';
    expect(html).toContain('colspan="2"');
    expect(html).toContain('font-size:24px');
    expect(html).toContain('page-break-after:always');
    expect(html).toContain('data:image/png;base64,AAAA');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('var(--');
    expect(html).not.toContain('<link');
  });

  it('writes variables with the preview data, and keeps them as tokens without it', async () => {
    const { calls, convert } = fakeConverter();
    const { press, host, flush } = await setup((h) => {
      h.converters.set({ pdf: convert });
      h.variables.set(VARIABLES);
      h.value.set('<p>Dear {{ name }}</p>');
    });
    await press('Download PDF');
    expect(calls[0]?.request.html).toContain('{{ name }}');

    host.previewData.set({ name: 'Rosa Quispe' });
    await flush();
    await press('Download PDF');
    expect(calls[1]?.request.html).toContain('Dear Rosa Quispe');
    expect(calls[1]?.request.html).not.toContain('{{ name }}');
  });

  it('sends no script, handler, script address or unsafe style to the converter', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.subject.set('</title><script>alert(1)</script>');
      host.header.set(
        '<p onclick="alert(2)">head</p><script>alert(3)</script>',
      );
      host.watermark.set('Draft');
      host.value.set(
        '<p onmouseover="alert(4)">x <a href="javascript:alert(5)">link</a></p>' +
          '<p style="background:url(https://evil.test/x.png);width:expression(alert(6))">styled</p>' +
          '<p><span style="color:red;background-image:url(javascript:alert(7))">c</span></p>' +
          '<img src="x" onerror="alert(8)"><iframe src="https://evil.test"></iframe>' +
          '<link rel="stylesheet" href="https://evil.test/a.css"><style>@import url(https://evil.test/b.css)</style>',
      );
    });
    await press('Download PDF');
    const request = calls[0]?.request;
    const sent = `${request?.html}${request?.header}${request?.footer}`;
    for (const danger of [
      '<script',
      'javascript:',
      'expression(',
      '<iframe',
      '<link',
      '@import',
      'evil.test',
    ]) {
      expect(sent.toLowerCase(), danger).not.toContain(danger);
    }
    expect(sent).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
  });

  it('keeps only images the converter can read without reaching a private place', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.value.set(
        '<figure><img src="http://169.254.169.254/latest" alt="metadata"></figure>' +
          '<figure><img src="https://cdn.test/a.png" alt="remote"></figure>' +
          '<figure><img src="/logo.png" alt="logo"></figure>',
      );
    });
    await press('Download PDF');
    const html = calls[0]?.request.html ?? '';
    expect(html).not.toContain('169.254.169.254');
    expect(html).toContain('metadata');
    expect(html).toContain('src="https://cdn.test/a.png"');
    expect(html).toContain(`src="${new URL('/logo.png', document.baseURI)}"`);
  });

  it('shows the work in progress and saves the file under the title', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, text, flush } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    expect(text()).toContain('Preparing the file');

    calls[0]?.resolve(new Blob(['%PDF'], { type: 'application/pdf' }));
    await flush();
    expect(saving.saved).toEqual([
      { href: 'blob:https://app.test/1', name: 'Offer.pdf', target: '' },
    ]);
    expect(text()).not.toContain('Preparing the file');
  });

  it('releases the temporary address of a saved file', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, flush, fixture } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    calls[0]?.resolve(new Blob(['%PDF']));
    await flush();
    fixture.destroy();
    expect(saving.revoked).toHaveBeenCalledWith('blob:https://app.test/1');
  });

  it('aborts a cancelled conversion and saves nothing when it still answers', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, text, flush } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    await press('Cancel download');
    expect(calls[0]?.signal.aborted).toBe(true);
    expect(text()).not.toContain('Preparing the file');

    calls[0]?.resolve(new Blob(['late']));
    await flush();
    expect(saving.saved).toEqual([]);
  });

  it('aborts the conversion in progress when the editor goes away', async () => {
    const { calls, convert } = fakeConverter();
    const { press, fixture } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    fixture.destroy();
    expect(calls[0]?.signal.aborted).toBe(true);
  });

  it('says a conversion failed and tries it again with the text as it is now', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, text, flush, host } = await setup((h) =>
      h.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    calls[0]?.reject(new Error('503'));
    await flush();
    expect(text()).toContain('The file could not be prepared');

    host.value.set('<h1>Offer</h1><p>Changed</p>');
    await flush();
    await press('Try again');
    expect(calls[1]?.request.html).toContain('Changed');
    expect(text()).not.toContain('The file could not be prepared');
    calls[1]?.resolve('https://files.test/offer.pdf');
    await flush();
    expect(saving.saved).toEqual([
      {
        href: 'https://files.test/offer.pdf',
        name: 'Offer.pdf',
        target: '_blank',
      },
    ]);
  });

  it('treats an address with an unsafe scheme as a failure', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, text, flush } = await setup((host) =>
      host.converters.set({ pdf: convert }),
    );
    await press('Download PDF');
    calls[0]?.resolve('javascript:alert(1)');
    await flush();
    expect(saving.saved).toEqual([]);
    expect(text()).toContain('The file could not be prepared');
  });

  it('downloads on request, merged with the data given', async () => {
    const { calls, convert } = fakeConverter();
    const { editor, flush } = await setup((host) => {
      host.converters.set({ docx: convert });
      host.variables.set(VARIABLES);
      host.value.set('<p>Dear {{ name }}</p>');
    });
    editor.download('docx', { name: 'Ana' });
    await flush();
    expect(calls[0]?.request.html).toContain('Dear Ana');
    editor.download('pdf');
    expect(calls.length).toBe(1);
  });

  it('says so when the template cannot be merged, and converts nothing', async () => {
    const { calls, convert } = fakeConverter();
    const { press, text } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.variables.set(VARIABLES);
      host.previewData.set({ name: 'Rosa' });
      host.value.set('<p>Dear {{ name }}</p>');
      host.renderer.set({
        render: () => {
          throw new Error('unclosed block');
        },
      });
    });
    await press('Download PDF');
    expect(text()).toContain('The file could not be prepared');
    expect(calls).toEqual([]);
  });

  it('closes the "More" panel so that it does not cover the progress', async () => {
    const sizes = ['offsetWidth', 'clientWidth'] as const;
    for (const size of sizes) {
      Object.defineProperty(HTMLElement.prototype, size, {
        configurable: true,
        get(this: HTMLElement) {
          return this.classList.contains('andes-toolbar__row') ? 200 : 30;
        },
      });
    }
    try {
      const { convert } = fakeConverter();
      const { press } = await setup((host) =>
        host.converters.set({ pdf: convert }),
      );
      await press('More tools');
      await press('Download PDF');
      expect(document.querySelector('.andes-toolbar__panel')).toBeNull();
    } finally {
      for (const size of sizes) {
        Reflect.deleteProperty(HTMLElement.prototype, size);
      }
    }
  });

  it('offers the downloads in the text mode toolbar too', async () => {
    const { convert } = fakeConverter();
    const { button } = await setup((host) => {
      host.mode.set('text');
      host.converters.set({ docx: convert });
    });
    expect(button('Download Word')).toBeDefined();
  });

  it('keeps the plain header and footer texts of a page with no rich ones', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.mode.set('text');
      host.converters.set({ pdf: convert });
      host.page.set({ header: 'Andes <Legal>', footer: '{page} of {pages}' });
    });
    await press('Download PDF');
    expect(calls[0]?.request.header).toContain('Andes &lt;Legal&gt;');
    expect(calls[0]?.request.footer).toContain(
      '{{ system.page }} of {{ system.pages }}',
    );
    expect(calls[0]?.request.html).not.toContain('Andes &lt;Legal&gt;');
  });

  it('sends the header and footer of a different first page', async () => {
    const { calls, convert } = fakeConverter();
    const { press } = await setup((host) => {
      host.converters.set({ pdf: convert });
      host.differentFirstPage.set(true);
    });
    await press('Download PDF');
    expect(calls[0]?.request.firstPage?.header).toContain('Cover');
    expect(calls[0]?.request.header).not.toContain('Cover');
  });

  it('aborts a conversion when another one starts', async () => {
    const saving = spyOnSaving();
    const { calls, convert } = fakeConverter();
    const { press, flush } = await setup((host) =>
      host.converters.set({ pdf: convert, docx: convert }),
    );
    await press('Download PDF');
    await press('Download Word');
    expect(calls[0]?.signal.aborted).toBe(true);
    calls[0]?.resolve(new Blob(['old']));
    calls[1]?.resolve(new Blob(['new']));
    await flush();
    expect(saving.saved.map((file) => file.name)).toEqual(['Offer.docx']);
  });
});

describe('download file names and addresses', () => {
  it('turns a title into a safe file name', () => {
    expect(
      andesRichTextDownloadFileName('Offer: 2026/03 "final"?', 'pdf'),
    ).toBe('Offer 2026 03 final.pdf');
    expect(andesRichTextDownloadFileName('..\\..\\etc', 'docx')).toBe(
      'etc.docx',
    );
    expect(andesRichTextDownloadFileName('a\u202efdp.exe', 'pdf')).toBe(
      'afdp.exe.pdf',
    );
    expect(andesRichTextDownloadFileName('CON', 'pdf')).toBe('_CON.pdf');
    expect(andesRichTextDownloadFileName(' . ', 'pdf')).toBe('document.pdf');
    expect(andesRichTextDownloadFileName('x'.repeat(300), 'pdf')).toHaveLength(
      104,
    );
  });

  it('accepts only addresses a browser can save without running them', () => {
    const base = 'http://intranet.test/app/';
    const href = (url: string) => andesRichTextDownloadHref(url, base);
    expect(href('https://files.test/a.pdf')).toBe('https://files.test/a.pdf');
    expect(href('blob:http://intranet.test/1')).toBe(
      'blob:http://intranet.test/1',
    );
    expect(href('/files/a.pdf')).toBe('http://intranet.test/files/a.pdf');
    expect(href('http://elsewhere.test/a.pdf')).toBeNull();
    expect(href('javascript:alert(1)')).toBeNull();
    expect(href(' JaVaScRiPt:alert(1)')).toBeNull();
    expect(href('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(href('file:///etc/passwd')).toBeNull();
    expect(href('')).toBeNull();
  });
});
