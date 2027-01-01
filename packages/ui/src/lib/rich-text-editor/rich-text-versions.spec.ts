import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import { AndesRichTextEditor } from './rich-text-editor';
import { andesRichTextToCompareText } from './rich-text-export';
import { andesRichTextFromHtml } from './rich-text-html';
import type {
  AndesRichTextToolbarItem,
  AndesRichTextVersion,
  AndesRichTextVersionSave,
} from './rich-text-editor-types';

const OLD: AndesRichTextVersion = {
  id: 'v1',
  date: '2026-03-04T15:30:00Z',
  author: 'Rosa Quispe',
  name: 'First draft',
  content: '<p>Hello</p><p>old line</p>',
};

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    locale="es-PE"
    [(value)]="value"
    [toolbar]="toolbar()"
    [versions]="versions()"
    [versionsLoading]="loading()"
    [readonly]="readonly()"
    (versionSave)="saved.push($event)"
    (versionRestore)="restored.push($event)"
  />`,
})
class Host {
  readonly value = signal('<p>Hello</p><p>new line</p>');
  readonly versions = signal<readonly AndesRichTextVersion[] | null>([OLD]);
  readonly loading = signal(false);
  readonly readonly = signal(false);
  readonly toolbar = signal<true | readonly AndesRichTextToolbarItem[]>(true);
  readonly saved: AndesRichTextVersionSave[] = [];
  readonly restored: AndesRichTextVersion[] = [];
}

async function setup(configure: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  configure(fixture.componentInstance);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    for (let i = 0; i < 2; i++) {
      fixture.detectChanges();
      await fixture.whenStable();
    }
  };
  await flush();
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const button = (name: string) =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (found) => {
        const label =
          found.getAttribute('aria-label') ?? found.textContent?.trim() ?? '';
        return label === name || label.startsWith(`${name}, `);
      },
    );
  const press = async (name: string) => {
    const found = button(name);
    expect(found, name).toBeDefined();
    found?.click();
    await flush();
  };
  const panel = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const open = () => press('Version history');
  return {
    fixture,
    flush,
    editor,
    button,
    press,
    panel,
    open,
    host: fixture.componentInstance,
  };
}

let originalMatchMedia: typeof window.matchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  document.body.replaceChildren();
});

describe('AndesRichTextEditor versions', () => {
  it('shows nothing at all without versions', async () => {
    const page = await setup((host) => host.versions.set(null));

    expect(page.button('Version history')).toBeUndefined();
    page.editor.openVersions();
    await page.flush();
    expect(page.panel()).toBeNull();
  });

  it('leaves the control out of a spelled-out bar too, without versions', async () => {
    const page = await setup((host) => {
      host.toolbar.set(['bold', 'versions']);
      host.versions.set(null);
    });
    expect(page.button('Version history')).toBeUndefined();

    page.host.versions.set([]);
    await page.flush();
    expect(page.button('Version history')).toBeDefined();
  });

  it('lists each version with its name, author and date in the editor locale', async () => {
    const page = await setup((host) =>
      host.versions.set([
        OLD,
        { ...OLD, id: 'v2', name: undefined, author: 'Luis' },
      ]),
    );
    await page.open();
    const text = page.panel()?.textContent ?? '';

    expect(text).toContain('First draft');
    expect(text).toContain('Unnamed version');
    expect(text).toContain('Rosa Quispe');
    expect(text).toContain(
      new Intl.DateTimeFormat('es-PE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(OLD.date)),
    );
    expect(document.querySelector('.andes-sheet__panel')).not.toBeNull();
  });

  it('says there are no versions yet, and that they are loading', async () => {
    const page = await setup((host) => host.versions.set([]));
    await page.open();
    expect(page.panel()?.textContent).toContain('No saved versions yet.');

    page.host.loading.set(true);
    await page.flush();
    expect(page.panel()?.querySelector('andes-spinner')).not.toBeNull();
    expect(page.panel()?.textContent).not.toContain('No saved versions yet.');
  });

  it('asks the application to save the text, with the name given', async () => {
    const page = await setup();
    await page.open();
    await page.press('Save version');
    const name = page
      .panel()
      ?.querySelector<HTMLInputElement>('input') as HTMLInputElement;
    name.value = '  Sent to review ';
    name.dispatchEvent(new Event('input'));
    await page.flush();
    await page.press('Save version');

    expect(page.host.saved).toEqual([
      { name: undefined, content: '<p>Hello</p><p>new line</p>' },
      { name: 'Sent to review', content: '<p>Hello</p><p>new line</p>' },
    ]);
  });

  it('shows a version as read-only text, and what changed since with signs and words', async () => {
    const page = await setup();
    await page.open();
    await page.press('View First draft');

    const preview = page.panel()?.querySelector('[role="textbox"]');
    expect(preview?.textContent).toContain('old line');
    expect(preview?.getAttribute('contenteditable')).toBeNull();

    await page.press('Changes');
    const removed = page.panel()?.querySelector('del');
    const added = page.panel()?.querySelector('ins');
    expect(removed?.textContent).toContain('old line');
    expect(removed?.textContent).toContain('Removed');
    expect(removed?.textContent).toContain('−');
    expect(added?.textContent).toContain('new line');
    expect(added?.textContent).toContain('Added');
    expect(added?.textContent).toContain('+');
  });

  it('compares headings and buttons as they are written, not in the capitals of an email', () => {
    const blocks = andesRichTextFromHtml(
      '<h2>Offer</h2><p data-button><a data-button href="https://example.com">Accept it</a></p>',
    );

    const text = andesRichTextToCompareText(blocks);

    expect(text).toContain('Offer');
    expect(text).not.toContain('OFFER');
    expect(text).not.toContain('ACCEPT IT');
  });

  it('asks before restoring, and restores in one undo step', async () => {
    const page = await setup();
    await page.open();
    await page.press('View First draft');
    await page.press('Restore this version');
    expect(page.host.value()).toBe('<p>Hello</p><p>new line</p>');

    await page.press('Restore');

    expect(page.host.value()).toBe('<p>Hello</p><p>old line</p>');
    expect(page.host.restored).toEqual([OLD]);
    // The caret is back in the text, where Ctrl+Z is heard.
    await vi.waitFor(() =>
      expect(document.activeElement?.getAttribute('role')).toBe('textbox'),
    );
    page.editor.undo();
    await page.flush();
    expect(page.host.value()).toBe('<p>Hello</p><p>new line</p>');
  });

  it('cleans the content of a version like any other input', async () => {
    const page = await setup((host) =>
      host.versions.set([
        {
          ...OLD,
          content:
            '<p onclick="steal()">safe<img src="javascript:alert(1)"><script>alert(1)</script></p>',
        },
      ]),
    );
    await page.open();
    await page.press('View First draft');
    await page.press('Restore this version');
    await page.press('Restore');

    expect(page.host.value()).toContain('<p>safe</p>');
    expect(page.host.value()).not.toMatch(/onclick|script|alert/);
  });

  it('offers no restore on a read-only editor', async () => {
    const page = await setup((host) => {
      host.readonly.set(true);
    });
    page.editor.openVersions();
    await page.flush();
    await page.press('View First draft');

    expect(page.button('Restore this version')).toBeUndefined();
  });

  it('opens in a drawer on a narrow screen', async () => {
    window.matchMedia = ((query: string) => ({
      matches: query === '(max-width: 639.98px)',
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    const page = await setup();
    page.editor.openVersions();
    await page.flush();

    expect(document.querySelector('.andes-drawer__panel')).not.toBeNull();
    expect(document.querySelector('.andes-sheet__panel')).toBeNull();
  });
});
