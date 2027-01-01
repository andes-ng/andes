import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { lucideBold, lucideItalic } from '@ng-icons/lucide';

import { lucideName } from '../../testing/lucide';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextToolbarItem } from './rich-text-editor-types';
import { present } from './present';
import { vi } from 'vitest';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [toolbar]="toolbar()"
    [compact]="compact()"
    [toolbarPosition]="position()"
    [toolbarSticky]="sticky()"
    [readonly]="readonly()"
    [blocks]="blocks()"
    [links]="links()"
    [bubbleToolbar]="bubble()"
    [toolbarLayout]="layout()"
    [toolbarPinned]="pinned()"
  />`,
})
class Host {
  readonly value = signal('');
  readonly toolbar = signal<boolean | readonly AndesRichTextToolbarItem[]>(
    true,
  );
  readonly compact = signal(false);
  readonly position = signal<'top' | 'bottom'>('top');
  readonly sticky = signal(false);
  readonly readonly = signal(false);
  readonly links = signal(true);
  readonly bubble = signal(false);
  readonly layout = signal<'collapse' | 'wrap' | 'scroll'>('collapse');
  readonly pinned = signal<readonly AndesRichTextToolbarItem[]>([]);
  readonly blocks = signal<
    readonly (
      | 'h1'
      | 'h2'
      | 'h3'
      | 'quote'
      | 'bullet'
      | 'ordered'
      | 'task'
      | 'code'
      | 'divider'
    )[]
  >([
    'h1',
    'h2',
    'h3',
    'quote',
    'bullet',
    'ordered',
    'task',
    'code',
    'divider',
  ]);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const surface = () =>
    root.querySelector<HTMLElement>('[role="textbox"]') as HTMLElement;
  const tools = () =>
    Array.from(
      root.querySelectorAll<HTMLButtonElement>(
        '[role="toolbar"] [data-rte-tool] button, [role="toolbar"] button[data-rte-tool]',
      ),
    );
  const named = (label: string) =>
    tools().find(
      (button) => button.getAttribute('aria-label') === label,
    ) as HTMLButtonElement;
  const type = async (text: string) => {
    for (const char of text) {
      surface().dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertText',
          data: char,
          cancelable: true,
          bubbles: true,
        }),
      );
      await flush();
    }
  };
  return {
    fixture,
    root,
    editor,
    flush,
    surface,
    tools,
    named,
    type,
    host: fixture.componentInstance,
  };
}

describe('AndesRichTextEditor toolbar', () => {
  it('is one toolbar of library toggles, buttons and a select, with lucide icons', async () => {
    const { root, tools } = await setup();

    expect(root.querySelectorAll('[role="toolbar"]')).toHaveLength(1);
    expect(root.querySelectorAll('andes-toggle').length).toBeGreaterThanOrEqual(
      9,
    );
    expect(root.querySelectorAll('andes-button').length).toBeGreaterThanOrEqual(
      3,
    );
    expect(root.querySelectorAll('andes-select')).toHaveLength(1);
    expect(tools().length).toBeGreaterThanOrEqual(14);
    const bold = root.querySelector('andes-toggle ng-icon');

    expect(bold?.querySelector('svg')).toBeTruthy();
    expect(lucideName(bold, { lucideBold, lucideItalic })).toBe('lucideBold');
  });

  it('gives every control an accessible name', async () => {
    const { tools } = await setup();
    const unnamed = tools().filter(
      (button) =>
        !(
          button.getAttribute('aria-label') ??
          button.textContent ??
          ''
        ).trim() && !button.getAttribute('aria-labelledby'),
    );

    expect(unnamed.map((b) => b.outerHTML)).toEqual([]);
  });

  it('is a single tab stop that follows focus', async () => {
    const { tools, flush } = await setup();
    await flush();
    const stops = () => tools().filter((button) => button.tabIndex === 0);

    expect(stops()).toHaveLength(1);
    present(tools()[3]).focus();
    await flush();

    expect(stops()).toEqual([tools()[3]]);
  });

  it('moves with the arrow keys, Home and End, wrapping and skipping disabled controls', async () => {
    const { tools, flush } = await setup();
    // Undo and redo start disabled, so the first reachable control is the block select.
    const enabled = () => tools().filter((button) => !button.disabled);
    present(enabled()[0]).focus();
    const press = async (key: string) => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await flush();
    };
    await press('ArrowRight');

    expect(document.activeElement).toBe(enabled()[1]);
    await press('End');
    expect(document.activeElement).toBe(enabled()[enabled().length - 1]);
    await press('ArrowRight');
    expect(document.activeElement).toBe(enabled()[0]);
    await press('ArrowLeft');
    expect(document.activeElement).toBe(enabled()[enabled().length - 1]);
    await press('Home');

    expect(document.activeElement).toBe(enabled()[0]);
  });

  it('shows what is on: bold follows the caret and a click formats', async () => {
    const { named, editor, type, flush, host } = await setup();
    editor.focus();
    await type('ab');
    named('Bold').click();
    await flush();

    expect(named('Bold').getAttribute('aria-pressed')).toBe('true');
    await type('c');
    expect(host.value()).toBe('<p>ab<strong>c</strong></p>');
    named('Bold').click();
    await flush();

    expect(named('Bold').getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps the text focused when a toolbar button is pressed with the pointer', async () => {
    const { named, editor, surface, flush } = await setup();
    editor.focus();
    const down = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    named('Italic').dispatchEvent(down);
    named('Italic').click();
    await flush();

    expect(down.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(surface());
  });

  it('keeps the focus on the button after a keyboard press, and the selection in the text', async () => {
    const { named, editor, type, flush, host } = await setup();
    host.value.set('<p>word</p>');
    await flush();
    editor.focus({ cursor: 'all' });
    await flush();
    const bold = named('Bold');
    bold.focus();
    bold.click();
    await flush();

    expect(document.activeElement).toBe(bold);
    expect(host.value()).toBe('<p><strong>word</strong></p>');
    document.dispatchEvent(new Event('selectionchange'));
    named('Italic').click();
    await flush();

    expect(host.value()).toBe('<p><strong><em>word</em></strong></p>');
    void type;
  });

  it('turns blocks on and off, and shows the one the caret is in', async () => {
    const { named, editor, type, flush, host } = await setup();
    editor.focus();
    await type('item');
    named('Bulleted list').click();
    await flush();

    expect(host.value()).toBe('<ul><li>item</li></ul>');
    expect(named('Bulleted list').getAttribute('aria-pressed')).toBe('true');
    named('Numbered list').click();
    await flush();
    expect(host.value()).toBe('<ol><li>item</li></ol>');
    named('Numbered list').click();
    await flush();

    expect(host.value()).toBe('<p>item</p>');
  });

  it('enables undo and redo only when there is something to undo or redo', async () => {
    const { named, editor, type, flush, host } = await setup();
    expect(named('Undo').disabled).toBe(true);
    editor.focus();
    await type('a');

    expect(named('Undo').disabled).toBe(false);
    named('Undo').click();
    await flush();
    expect(host.value()).toBe('');
    expect(named('Redo').disabled).toBe(false);
    named('Redo').click();
    await flush();

    expect(host.value()).toBe('<p>a</p>');
  });

  it('inserts a divider', async () => {
    const { named, editor, type, flush, host } = await setup();
    editor.focus();
    await type('a');
    named('Divider').click();
    await flush();

    expect(host.value()).toBe('<p>a</p><hr><p></p>');
  });

  it('changes the block style from the select', async () => {
    const { root, editor, type, flush, host } = await setup();
    editor.focus();
    await type('title');
    const select = root.querySelector('andes-select') as HTMLElement;
    const trigger = select.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    await flush();
    const option = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((o) => o.textContent?.includes('Heading 2'));
    option?.click();
    await flush();

    expect(host.value()).toBe('<h2>title</h2>');
    expect(trigger.textContent).toContain('Heading 2');
  });

  it('is configurable, never starts or ends with a separator and never doubles one', async () => {
    const { root, host, flush } = await setup();
    host.toolbar.set([
      'separator',
      'bold',
      'separator',
      'separator',
      'italic',
      'separator',
    ]);
    await flush();
    const groups = Array.from(
      root.querySelectorAll('[role="toolbar"] .andes-toolbar__group'),
    ).map((group) =>
      Array.from(group.querySelectorAll('button[aria-label]'))
        .map((el) => el.getAttribute('aria-label'))
        .join(' '),
    );

    expect(groups.join(' | ')).toBe('Bold | Italic');
  });

  it('can be hidden', async () => {
    const { root, host, flush } = await setup();
    host.toolbar.set(false);
    await flush();

    expect(root.querySelector('[role="toolbar"]')).toBeNull();
  });

  it('has a compact bar, a bottom position and a sticky mode', async () => {
    const { root, host, flush, tools } = await setup();
    const full = tools().length;
    host.compact.set(true);
    host.position.set('bottom');
    host.sticky.set(true);
    await flush();

    expect(tools().length).toBeLessThan(full);
    expect(root.querySelector('.andes-rte--toolbar-bottom')).not.toBeNull();
    expect(
      root.querySelector('andes-rich-text-editor')?.hasAttribute('data-sticky'),
    ).toBe(true);
    expect(
      root.querySelector('andes-rich-text-toolbar')?.getAttribute('data-size'),
    ).toBe('sm');
  });

  it('keeps one row by default, and wraps or scrolls only when asked to', async () => {
    const { root, host, flush, surface } = await setup();
    const bar = () =>
      root.querySelector('andes-rich-text-toolbar') as HTMLElement;
    expect(bar().getAttribute('data-layout')).toBe('collapse');
    host.layout.set('scroll');
    await flush();
    expect(bar().getAttribute('data-layout')).toBe('scroll');

    // The arrow keys follow the order of the controls in the markup, which is the wrap order.
    host.layout.set('wrap');
    await flush();
    surface().focus();
    const buttons = Array.from(
      bar().querySelectorAll<HTMLButtonElement>('[role="toolbar"] button'),
    ).filter((button) => !button.disabled);
    present(buttons[0]).focus();
    present(buttons[0]).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await flush();
    expect(document.activeElement).toBe(buttons[1]);
    present(buttons[1]).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    await flush();
    expect(document.activeElement).toBe(buttons[buttons.length - 1]);
  });

  it('leaves out the controls the editor does not allow', async () => {
    const { named, host, flush, root } = await setup();
    host.blocks.set(['bullet']);
    host.links.set(false);
    await flush();

    expect(named('Bulleted list')).toBeDefined();
    expect(named('Numbered list')).toBeUndefined();
    expect(named('Link')).toBeUndefined();
    expect(named('Quote')).toBeUndefined();
    expect(root.querySelector('andes-select')).not.toBeNull();
  });

  it('is off while the editor is read-only, except for searching', async () => {
    const { tools, named, host, flush } = await setup();
    host.readonly.set(true);
    await flush();

    const search = named('Find and replace');
    expect(search?.disabled).toBe(false);
    expect(
      tools()
        .filter((button) => button !== search)
        .every((button) => button.disabled),
    ).toBe(true);
  });
});

describe('AndesRichTextEditor link popover', () => {
  const linkForm = () => document.querySelector('andes-rich-text-link-form');
  const field = () => linkForm()?.querySelector('input') as HTMLInputElement;

  it('opens from the toolbar button and from Ctrl/Cmd+K, anchored to the button', async () => {
    const { named, editor, surface, flush } = await setup();
    editor.focus();
    named('Link').click();
    await flush();
    await vi.waitFor(() => expect(linkForm()).not.toBeNull());
    await flush();

    expect(linkForm()).not.toBeNull();
    expect(field().getAttribute('aria-label')).toBe('Link address');
    editor.linkOpen.set(false);
    await flush();
    surface().dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();

    expect(editor.linkOpen()).toBe(true);
  });

  it('links the selection with Enter and reports a bad address under the field', async () => {
    const { editor, type, flush, host } = await setup();
    editor.focus();
    await type('docs');
    editor.focus({ cursor: 'all' });
    editor.linkOpen.set(true);
    await flush();
    await vi.waitFor(() => expect(linkForm()).not.toBeNull());
    await flush();
    const set = async (value: string) => {
      field().value = value;
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await flush();
    };
    await set('javascript:alert(1)');
    field().dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();

    expect(linkForm()?.querySelector('[role="alert"]')?.textContent).toContain(
      'Enter a web, email or phone link',
    );
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(host.value()).toBe('<p>docs</p>');
    await set('example.com/docs');
    field().dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();

    expect(host.value()).toBe(
      '<p><a href="https://example.com/docs" target="_blank" rel="noopener noreferrer">docs</a></p>',
    );
    expect(editor.linkOpen()).toBe(false);
  });

  it('shows the current address and can remove the link', async () => {
    const { editor, host, flush } = await setup();
    host.value.set('<p><a href="https://x.example">go</a></p>');
    await flush();
    editor.focus({ cursor: 'end' });
    await flush();
    editor.linkOpen.set(true);
    await flush();
    await vi.waitFor(() => expect(linkForm()).not.toBeNull());
    await flush();

    expect(field().value).toBe('https://x.example');
    const remove = Array.from(
      linkForm()?.querySelectorAll('button') ?? [],
    ).find((b) => b.getAttribute('aria-label') === 'Remove link');
    remove?.click();
    await flush();

    expect(host.value()).toBe('<p>go</p>');
  });

  it('inserts the address as the link text at a bare caret', async () => {
    const { editor, flush, host } = await setup();
    editor.focus();
    expect(editor.applyLink('me@example.com')).toBe(true);
    await flush();

    expect(host.value()).toContain('<a href="mailto:me@example.com"');
    expect(editor.applyLink('javascript:alert(1)')).toBe(false);
  });
});

describe('AndesRichTextEditor selection toolbar', () => {
  it('floats over a selection with the inline formats, and is off by default', async () => {
    const { root, host, flush, editor, type } = await setup();
    // jsdom lays nothing out: give the selection a box.
    Range.prototype.getBoundingClientRect = () => ({
      left: 40,
      top: 20,
      width: 20,
      height: 16,
      right: 60,
      bottom: 36,
      x: 40,
      y: 20,
      toJSON: () => ({}),
    });
    host.bubble.set(true);
    await flush();
    editor.focus();
    await type('abc');
    editor.focus({ cursor: 'all' });
    document.dispatchEvent(new Event('selectionchange'));
    await flush();
    const bubble = root.querySelector('.andes-rte__bubble');

    expect(
      bubble?.querySelector('[role="toolbar"]')?.getAttribute('aria-label'),
    ).toBe('Selection formatting');
    expect(bubble?.querySelectorAll('andes-toggle')).toHaveLength(6);
    host.bubble.set(false);
    await flush();

    expect(root.querySelector('.andes-rte__bubble')).toBeNull();
  });

  it('keeps the selection toolbar inside the editor when the text is at its edge', async () => {
    const { host, editor, root, type, flush } = await setup();
    const box = (left: number, top: number, width: number, height: number) =>
      new DOMRect(left, top, width, height);
    vi.spyOn(Range.prototype, 'getBoundingClientRect').mockReturnValue(
      box(0, 200, 40, 20),
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      box(0, 0, 390, 600),
    );
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
    host.bubble.set(true);
    await flush();
    editor.focus();
    await type('abc');
    editor.focus({ cursor: 'all' });
    document.dispatchEvent(new Event('selectionchange'));
    await flush();

    const bubble = root.querySelector<HTMLElement>('.andes-rte__bubble');

    expect(bubble?.style.left).toBe('4px');
    vi.restoreAllMocks();
  });

  describe('in a row too narrow for every control', () => {
    const sizes = ['offsetWidth', 'clientWidth'] as const;

    beforeEach(() => {
      for (const size of sizes) {
        Object.defineProperty(HTMLElement.prototype, size, {
          configurable: true,
          get(this: HTMLElement) {
            return this.classList.contains('andes-toolbar__row') ? 200 : 30;
          },
        });
      }
    });

    afterEach(() => {
      for (const size of sizes) {
        Reflect.deleteProperty(HTMLElement.prototype, size);
      }
    });

    const more = (root: HTMLElement) =>
      present(
        root.querySelector<HTMLButtonElement>('[data-toolbar-more] button'),
      );
    const panel = (root: HTMLElement) =>
      root.querySelector<HTMLElement>('.andes-toolbar__panel');

    it('puts the rest behind a button that opens and closes them', async () => {
      const { root, flush } = await setup();
      await flush();
      expect(more(root).getAttribute('aria-label')).toBe('More tools');
      expect(more(root).getAttribute('aria-expanded')).toBe('false');
      expect(panel(root)).toBeNull();
      expect(root.querySelector('[aria-label="Quote"]')).toBeNull();

      more(root).click();
      await flush();
      expect(more(root).getAttribute('aria-expanded')).toBe('true');
      expect(panel(root)?.id).toBe(more(root).getAttribute('aria-controls'));
      expect(panel(root)?.querySelector('[aria-label="Quote"]')).not.toBeNull();

      document.body.dispatchEvent(new Event('pointerdown'));
      await flush();
      expect(panel(root)).toBeNull();
    });

    it('closes with Escape and hands the focus back to the button', async () => {
      const { root, flush } = await setup();
      await flush();
      more(root).focus();
      more(root).click();
      await flush();
      more(root).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await flush();
      expect(panel(root)).toBeNull();
      expect(document.activeElement).toBe(more(root));
    });

    it('keeps a pinned tool in the row', async () => {
      const { root, host, flush } = await setup();
      host.pinned.set(['quote']);
      await flush();

      const row = present(
        root.querySelector<HTMLElement>('.andes-toolbar__row'),
      );
      expect(row.querySelector('[aria-label="Quote"]')).not.toBeNull();
    });

    it('shows every control again in several rows when asked to', async () => {
      const { root, host, flush } = await setup();
      host.layout.set('wrap');
      await flush();
      expect(root.querySelector('[data-toolbar-more]')).toBeNull();
      expect(root.querySelector('[aria-label="Quote"]')).not.toBeNull();
    });
  });
});
