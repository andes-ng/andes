import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesWatermark } from '../watermark';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesTemplateVariable } from './rich-text-template';
import type {
  AndesRichTextTemplate,
  AndesRichTextToolbarItem,
  AndesRichTextUploadHandler,
} from './rich-text-editor-types';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [mode]="mode()"
    [(value)]="value"
    [toolbar]="toolbar()"
    [templates]="templates"
    [images]="true"
    [uploadHandler]="upload"
    [variables]="variables()"
    [tables]="true"
    [showOutline]="outline()"
    [watermark]="watermark()"
    [preview]="preview()"
  />`,
})
class Host {
  readonly mode = signal<'text' | 'document'>('text');
  readonly outline = signal(false);
  readonly preview = signal(false);
  readonly watermark = signal<string | undefined>(undefined);
  readonly value = signal('<p>Plain words</p>');
  readonly toolbar = signal<readonly AndesRichTextToolbarItem[]>([
    'bold',
    'undo',
  ]);
  readonly templates: AndesRichTextTemplate[] = [];
  upload: AndesRichTextUploadHandler | undefined;
  readonly variables = signal<readonly AndesTemplateVariable[] | null>(null);
}

async function setup(configure: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  configure(fixture.componentInstance);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const buttonNamed = (name: string) =>
    Array.from(document.querySelectorAll('button')).find(
      (button) =>
        (button.getAttribute('aria-label') ?? button.textContent?.trim()) ===
        name,
    ) as HTMLButtonElement;
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  return {
    fixture,
    flush,
    buttonNamed,
    editor,
    host: fixture.componentInstance,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesRichTextEditor shortcuts', () => {
  it('draws the shortcut of a button as key caps in its tooltip', async () => {
    const { buttonNamed, flush } = await setup();
    buttonNamed('Bold').dispatchEvent(new FocusEvent('focus'));
    buttonNamed('Bold').dispatchEvent(
      new FocusEvent('focusin', { bubbles: true }),
    );
    const tooltip = await vi.waitFor(async () => {
      await flush();
      const found = document.querySelector('[role="tooltip"]');
      expect(found).not.toBeNull();
      return found;
    });

    expect(tooltip?.textContent).toContain('Bold');
    expect(tooltip?.querySelector('andes-kbd kbd')).not.toBeNull();
    expect(tooltip?.textContent).toContain('B');
  });
});

const picture = () => new File(['x'], 'photo.png', { type: 'image/png' });

describe('AndesRichTextEditor uploads', () => {
  it('shows each upload as a named progress bar', async () => {
    const { editor, flush } = await setup((host) => {
      host.upload = (_file, { progress }) => {
        progress(0.4);
        return new Promise<string>(() => undefined);
      };
    });
    editor.insertImageFiles([picture()]);
    await flush();

    const bar = document.querySelector('andes-progress [role="progressbar"]');
    expect(bar?.getAttribute('aria-label')).toBe('Uploading photo.png');
    expect(bar?.getAttribute('aria-valuenow')).toBe('40');
  });

  it('says why an upload failed', async () => {
    const { editor, flush } = await setup((host) => {
      host.upload = () => Promise.reject(new Error('offline'));
    });
    editor.insertImageFiles([picture()]);
    await flush();
    await flush();

    expect(document.querySelector('[role="alert"]')?.textContent).toContain(
      'photo.png could not be uploaded.',
    );
  });
});

const LETTER: AndesRichTextTemplate = {
  id: 'letter',
  name: 'Letter',
  category: 'Mail',
  description: 'A short letter',
  content: '<p>Dear reader</p>',
};

describe('AndesRichTextEditor template gallery', () => {
  const open = async () => {
    const page = await setup((host) => {
      host.toolbar.set(['templates']);
      host.templates.push(LETTER);
      host.value.set('');
    });
    page.buttonNamed('Templates').click();
    await page.flush();
    return page;
  };

  it('shows each template as a card, in a named region that takes the keyboard', async () => {
    await open();

    const card = document.querySelector('[role="dialog"] andes-card');
    expect(card?.querySelector('andes-card-title')?.textContent?.trim()).toBe(
      'Letter',
    );
    const region = card?.closest('andes-scroll-area [role="region"]');
    expect(region?.getAttribute('aria-label')).toBe('Templates');
    expect(region?.getAttribute('tabindex')).toBe('0');
  });

  it('applies the template of a card from its button', async () => {
    const { buttonNamed, flush, host } = await open();
    buttonNamed('Replace document').click();
    await flush();

    expect(host.value()).toContain('Dear reader');
  });
});

describe('AndesRichTextEditor variable list', () => {
  it('scrolls in a scroll area and follows the keyboard', async () => {
    const seen: string[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      seen.push(this.textContent ?? '');
    };
    try {
      const page = await setup((host) => {
        host.toolbar.set(['variable']);
        host.variables.set([
          { path: 'first', label: 'First' },
          { path: 'second', label: 'Second' },
        ]);
      });
      page.buttonNamed('Insert variable').click();
      await page.flush();
      const list = document.querySelector('[role="listbox"]') as HTMLElement;
      expect(list.closest('andes-scroll-area')).not.toBeNull();

      const search = document.querySelector(
        'andes-rich-text-variable-list input',
      ) as HTMLInputElement;
      search.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      await page.flush();

      expect(seen.at(-1)).toContain('Second');
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });
});

describe('AndesRichTextEditor context menu', () => {
  const IMAGE =
    '<p>Before</p><p><img src="https://example.com/a.png" alt="A"></p>';

  const open = async (value: string) => {
    const page = await setup((host) => {
      host.value.set(value);
      host.variables.set([{ path: 'name', label: 'Name' }]);
    });
    const surface = document.querySelector(
      '.andes-rte__surface',
    ) as HTMLElement;
    const rightClick = async (selector: string) => {
      const target = surface.querySelector(selector) as HTMLElement;
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: 5,
        clientY: 5,
      });
      target.dispatchEvent(event);
      await page.flush();
      await page.flush();
      return event;
    };
    const entries = () =>
      Array.from(document.querySelectorAll('[role="menuitem"]')).map(
        (item) => item.textContent?.trim() ?? '',
      );
    const choose = async (label: string) => {
      (
        Array.from(
          document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
        ).find((item) => item.textContent?.trim() === label) as HTMLElement
      ).click();
      await page.flush();
    };
    return { ...page, surface, rightClick, entries, choose };
  };

  it('offers the actions of an image on right click, and runs them', async () => {
    const { rightClick, entries, choose, host } = await open(IMAGE);
    await rightClick('[data-rte-block] img');

    expect(entries()).toContain('Image details');
    expect(entries()).toContain('Replace image');
    await choose('Remove image');
    expect(host.value()).not.toContain('<img');
  });

  it('opens on a selected image with Shift+F10 and gives the focus back on Escape', async () => {
    const { surface, entries, flush } = await open(IMAGE);
    surface.focus();
    surface
      .querySelector('figure')
      ?.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, cancelable: true }),
      );
    await flush();
    surface.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F10',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();
    await flush();
    expect(entries()).toContain('Remove image');

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await flush();
    expect(entries()).toEqual([]);
    expect(document.activeElement).toBe(surface);
  });

  it('offers the table actions on right click in a cell', async () => {
    const { rightClick, entries, choose, host } = await open(
      '<table><tbody><tr><td>one</td></tr></tbody></table>',
    );
    await rightClick('td');

    expect(entries()).toContain('Delete table');
    await choose('Insert row below');
    expect(host.value().match(/<tr/g)).toHaveLength(2);
  });

  it('edits or removes a variable on right click', async () => {
    const { rightClick, entries, choose, host } = await open(
      '<p>Hello {{name}}</p>',
    );
    await rightClick('[data-rte-atom]');

    expect(entries()).toEqual(['Edit variable', 'Remove variable']);
    await choose('Remove variable');
    expect(host.value()).not.toContain('name');
  });

  it('leaves the menu of the browser on ordinary text', async () => {
    const { rightClick, entries } = await open(IMAGE);
    const event = await rightClick('p');

    expect(event.defaultPrevented).toBe(false);
    expect(entries()).toEqual([]);
  });
});

describe('AndesRichTextEditor forms on a phone', () => {
  const IMAGE = '<p><img src="https://example.com/a.png" alt="A"></p><p>x</p>';
  let original: typeof window.matchMedia;

  beforeEach(() => {
    original = window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = original;
  });

  const screenIs = (narrow: boolean) => {
    window.matchMedia = ((query: string) => ({
      matches: narrow && query === '(max-width: 639.98px)',
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
  };

  const openDetails = async () => {
    const page = await setup((host) => host.value.set(IMAGE));
    const surface = document.querySelector(
      '.andes-rte__surface',
    ) as HTMLElement;
    surface.focus();
    surface
      .querySelector('figure')
      ?.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, cancelable: true }),
      );
    await page.flush();
    await page.flush();
    page.buttonNamed('Image details').click();
    await page.flush();
    return page;
  };

  it('opens the form of an object in a drawer on a narrow screen', async () => {
    screenIs(true);
    await openDetails();

    const drawer = document.querySelector('.andes-drawer__panel');
    expect(
      drawer?.querySelector('[aria-label="Alternative text"]'),
    ).toBeTruthy();
    expect(document.querySelector('.andes-popover-content')).toBeNull();
  });

  it('keeps the floating panel on a wide screen', async () => {
    screenIs(false);
    await openDetails();

    expect(document.querySelector('.andes-drawer__panel')).toBeNull();
    expect(
      document.querySelector('[aria-label="Alternative text"]'),
    ).not.toBeNull();
  });

  it('opens the form of a variable in a drawer on a narrow screen', async () => {
    screenIs(true);
    const page = await setup((host) => {
      host.value.set('<p>Hello {{name}}</p>');
      host.variables.set([{ path: 'name', label: 'Name' }]);
    });
    (document.querySelector('[data-rte-atom]') as HTMLElement).click();
    await page.flush();

    const drawer = document.querySelector('.andes-drawer__panel');
    expect(drawer?.querySelector('andes-rich-text-template-form')).toBeTruthy();
  });
});

describe('AndesRichTextEditor outline', () => {
  const SECTIONS = '<h1>Summary</h1><p>a</p><h2>Taxes</h2><p>b</p>';

  const document_ = async (
    outline: boolean,
    mode: 'text' | 'document' = 'document',
  ) =>
    setup((host) => {
      host.mode.set(mode);
      host.value.set(SECTIONS);
      host.outline.set(outline);
    });

  const links = () =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('andes-anchor a'));

  it('is not drawn unless asked for', async () => {
    await document_(false);
    expect(document.querySelector('andes-anchor')).toBeNull();
  });

  it('lists the headings of a document and takes the reader to one', async () => {
    const page = await document_(true);
    expect(links().map((link) => link.textContent?.trim())).toEqual([
      'Summary',
      'Taxes',
    ]);

    links()[1]?.click();
    await page.flush();

    expect(document.activeElement?.tagName).toBe('H2');
    expect(document.activeElement?.textContent?.trim()).toBe('Taxes');
  });

  it('follows the headings as they change', async () => {
    const page = await document_(true);
    page.host.value.set('<h1>Only one</h1>');
    await page.flush();
    await page.flush();

    expect(links().map((link) => link.textContent?.trim())).toEqual([
      'Only one',
    ]);
  });
});

describe('AndesRichTextEditor watermark', () => {
  const mark = (fixture: ComponentFixture<Host>) =>
    fixture.debugElement
      .query(By.directive(AndesWatermark))
      ?.componentInstance.content() as string | undefined;

  const page = (text: string | undefined, preview: boolean) =>
    setup((host) => {
      host.mode.set('document');
      host.watermark.set(text);
      host.preview.set(preview);
    });

  it('stamps the text the application gives over the preview of a document', async () => {
    const { fixture } = await page('Draft', true);
    expect(mark(fixture)).toBe('Draft');
  });

  it('is not drawn while writing', async () => {
    const { fixture } = await page('Draft', false);
    expect(mark(fixture)).toBeUndefined();
  });

  it('is not drawn unless the application gives a text', async () => {
    const { fixture } = await page(undefined, true);
    expect(mark(fixture)).toBeUndefined();
  });
});

describe('AndesRichTextEditor outline in preview', () => {
  it('points at the headings on screen, which the preview draws anew', async () => {
    await setup((host) => {
      host.mode.set('document');
      host.value.set('<h1>For {{name}}</h1><p>a</p>');
      host.variables.set([{ path: 'name', label: 'Name' }]);
      host.outline.set(true);
      host.preview.set(true);
    });
    const link = document.querySelector('andes-anchor a') as HTMLAnchorElement;
    const id = link.getAttribute('href')?.slice(1) ?? '';

    expect(document.getElementById(id)?.tagName).toBe('H1');
  });
});
