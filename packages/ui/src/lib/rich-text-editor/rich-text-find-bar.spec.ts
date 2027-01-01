import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextLabels } from './rich-text-editor-types';
import { present } from './present';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [readonly]="readonly()"
    [labels]="labels()"
  />`,
})
class Host {
  readonly value = signal(
    '<p>cat <strong>Ca</strong>t catalog</p><ul><li>dog cat</li></ul>',
  );
  readonly readonly = signal(false);
  readonly labels = signal<Partial<AndesRichTextLabels>>({});
}

/** What the browser's highlight registry holds, by name. */
const painted = new Map<string, Set<Range>>();

class FakeHighlight extends Set<Range> {
  priority = 0;
}

describe('find and replace in the editor', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(() => {
    painted.clear();
    vi.stubGlobal('Highlight', FakeHighlight);
    vi.stubGlobal('CSS', { highlights: painted });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    fixture.nativeElement.remove();
    vi.unstubAllGlobals();
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const surface = () =>
    present(root().querySelector<HTMLElement>('.andes-rte__surface'));
  const bar = () =>
    root().querySelector<HTMLElement>('andes-rich-text-find-bar');
  const field = (label: string) =>
    present(
      root().querySelector<HTMLInputElement>(`input[aria-label="${label}"]`),
    );
  const button = (label: string) =>
    present(
      root().querySelector<HTMLButtonElement>(
        `andes-rich-text-find-bar button[aria-label="${label}"]`,
      ),
    );
  const counter = () =>
    present(bar()).querySelector('[role="status"]')?.textContent?.trim();

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function press(
    target: EventTarget,
    key: string,
    init: KeyboardEventInit = {},
  ): Promise<boolean> {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    await settle();
    return event.defaultPrevented;
  }

  async function write(input: HTMLInputElement, text: string): Promise<void> {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  }

  async function search(query: string): Promise<void> {
    surface().focus();
    await press(surface(), 'f', { ctrlKey: true });
    await write(field('Find'), query);
  }

  const editor = () =>
    fixture.debugElement.query(By.directive(AndesRichTextEditor))
      .componentInstance as AndesRichTextEditor;

  it.each([{ ctrlKey: true }, { metaKey: true }])(
    'opens with %o+F, takes the browser shortcut and focuses the query',
    async (modifier) => {
      surface().focus();

      expect(await press(surface(), 'f', modifier)).toBe(true);
      expect(document.activeElement).toBe(field('Find'));
    },
  );

  it('leaves the shortcut to the browser outside the editor', async () => {
    expect(await press(document.body, 'f', { ctrlKey: true })).toBe(false);
    expect(bar()).toBeNull();
  });

  it('opens from the toolbar', async () => {
    present(
      root().querySelector<HTMLButtonElement>(
        'andes-rich-text-toolbar button[aria-label="Find and replace"]',
      ),
    ).click();
    await settle();

    expect(bar()).not.toBeNull();
  });

  it('closes with Escape, giving back the focus and the selection', async () => {
    surface().focus();
    const text = present(surface().querySelector('[data-rte-run]')).firstChild;
    const range = document.createRange();
    range.setStart(present(text), 1);
    range.setEnd(present(text), 3);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    await press(surface(), 'f', { ctrlKey: true });

    await press(field('Find'), 'Escape');

    expect(bar()).toBeNull();
    expect(document.activeElement).toBe(surface());
    expect(document.getSelection()?.toString()).toBe('at');
  });

  it('closes with Escape pressed in the text', async () => {
    await search('cat');
    surface().focus();

    await press(surface(), 'Escape');

    expect(bar()).toBeNull();
  });

  it('counts the matches and walks them with Enter, Shift+Enter and the buttons', async () => {
    await search('cat');
    expect(counter()).toBe('1 of 4');

    await press(field('Find'), 'Enter');
    expect(counter()).toBe('2 of 4');
    await press(field('Find'), 'Enter', { shiftKey: true });
    await press(field('Find'), 'Enter', { shiftKey: true });
    expect(counter()).toBe('4 of 4');
    button('Next match').click();
    await settle();
    expect(counter()).toBe('1 of 4');
    button('Previous match').click();
    await settle();
    expect(counter()).toBe('4 of 4');
  });

  it('marks every match and the current one apart, without touching the value or the history', async () => {
    const before = host.value();

    await search('cat');

    expect(painted.get('andes-rte-find')?.size).toBe(3);
    expect(
      [...present(painted.get('andes-rte-find-current'))].map(String),
    ).toEqual(['cat']);
    expect(host.value()).toBe(before);
    expect(editor().getHtml()).toBe(before);
    expect(editor().canUndo()).toBe(false);

    await press(field('Find'), 'Escape');
    expect(painted.get('andes-rte-find')?.size).toBe(0);
    expect(painted.get('andes-rte-find-current')?.size).toBe(0);
  });

  it('starts with case and whole words off, and narrows the search when turned on', async () => {
    await search('cat');
    expect(button('Match case').getAttribute('aria-pressed')).toBe('false');
    expect(button('Whole words').getAttribute('aria-pressed')).toBe('false');

    button('Match case').click();
    await settle();
    expect(counter()).toBe('1 of 3');
    button('Whole words').click();
    await settle();
    expect(counter()).toBe('1 of 2');
  });

  it('says when nothing matches', async () => {
    await search('zebra');

    expect(counter()).toBe('No results');
    expect(button('Replace all').disabled).toBe(true);
  });

  it('replaces the current match and moves on to the next', async () => {
    await search('cat');
    await write(field('Replace with'), 'cow');

    button('Replace').click();
    await settle();

    expect(host.value()).toContain('<p>cow <strong>Ca</strong>t catalog</p>');
    expect(counter()).toBe('1 of 3');
  });

  it('replaces all in one step that a single undo brings back', async () => {
    const before = host.value();
    await search('cat');
    await write(field('Replace with'), 'cow');

    button('Replace all').click();
    await settle();

    expect(host.value()).toBe(
      '<p>cow <strong>cow</strong> cowalog</p><ul><li>dog cow</li></ul>',
    );
    editor().undo();
    await settle();
    expect(host.value()).toBe(before);
    expect(editor().canUndo()).toBe(false);
  });

  it('searches but does not replace in a read-only editor', async () => {
    host.readonly.set(true);
    await search('cat');

    expect(counter()).toBe('1 of 4');
    expect(button('Replace').disabled).toBe(true);
    expect(button('Replace all').disabled).toBe(true);
    await press(field('Replace with'), 'Enter');
    expect(host.value()).toContain('<p>cat ');
  });

  it('speaks the texts given in labels', async () => {
    host.labels.set({
      findQuery: 'Buscar',
      findCount: '{current} de {total}',
      findNext: 'Siguiente',
    });
    fixture.detectChanges();
    surface().focus();
    await press(surface(), 'f', { ctrlKey: true });
    await write(field('Buscar'), 'cat');

    expect(counter()).toBe('1 de 4');
    expect(button('Siguiente')).toBeTruthy();
  });
});
