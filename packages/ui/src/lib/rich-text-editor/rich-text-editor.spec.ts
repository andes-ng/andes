import { Directionality } from '@angular/cdk/bidi';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import type { AndesRichTextBlockKey } from './rich-text-commands';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextToolbarItem } from './rich-text-editor-types';
import type { AndesRichTextMark } from './rich-text-model';
import { present } from './present';

type Format = 'html' | 'markdown' | 'json';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    placeholder="Write something"
    [(value)]="value"
    [format]="format()"
    [toolbar]="toolbar()"
    [readonly]="readonly()"
    [disabled]="disabled()"
    [maxLength]="maxLength()"
    [countMax]="countMax()"
    [showCount]="showCount()"
    [markdownShortcuts]="markdownShortcuts()"
    [marks]="marks()"
    [blocks]="blocks()"
    [pastePlainText]="pastePlainText()"
    [bubbleToolbar]="bubble()"
    [toolbarPosition]="position()"
    [compact]="compact()"
    (submitted)="submitted.push($event)"
    (focused)="events.push('focus')"
    (blurred)="events.push('blur')"
  />`,
})
class Host {
  readonly value = signal('');
  readonly format = signal<Format>('html');
  readonly toolbar = signal<boolean | readonly AndesRichTextToolbarItem[]>(
    true,
  );
  readonly markdownShortcuts = signal(true);
  readonly readonly = signal(false);
  readonly disabled = signal(false);
  readonly maxLength = signal<number | undefined>(undefined);
  readonly countMax = signal<number | undefined>(undefined);
  readonly showCount = signal(false);
  readonly marks = signal<readonly AndesRichTextMark[]>([
    'bold',
    'italic',
    'underline',
    'strike',
    'code',
  ]);
  readonly blocks = signal<readonly AndesRichTextBlockKey[]>([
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
  readonly pastePlainText = signal(false);
  readonly bubble = signal(false);
  readonly position = signal<'top' | 'bottom'>('top');
  readonly compact = signal(false);
  readonly submitted: string[] = [];
  readonly events: string[] = [];
}

@Component({
  imports: [AndesRichTextEditor, ReactiveFormsModule],
  template: `<andes-rich-text-editor
    aria-label="Body"
    [formControl]="control"
  />`,
})
class ReactiveHost {
  readonly control = new FormControl('<p>start</p>', { nonNullable: true });
}

@Component({
  imports: [AndesRichTextEditor, FormsModule],
  template: `<andes-rich-text-editor
    aria-label="Body"
    [(ngModel)]="model"
    format="markdown"
  />`,
})
class ModelHost {
  model = '# Title';
}

interface Harness<T> {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  root: HTMLElement;
  editor: AndesRichTextEditor;
  surface: () => HTMLElement;
  flush: () => Promise<void>;
}

async function mount<T>(component: new () => T): Promise<Harness<T>> {
  const fixture = TestBed.createComponent(component);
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
  return { fixture, root, editor, surface, flush };
}

async function setup() {
  const h = await mount(Host);
  const { surface, flush } = h;
  const input = async (
    inputType: string,
    data?: string,
    init: InputEventInit = {},
  ) => {
    const event = new InputEvent('beforeinput', {
      inputType,
      ...(data === undefined ? {} : { data }),
      cancelable: true,
      bubbles: true,
      ...init,
    });
    surface().dispatchEvent(event);
    await flush();
    return event;
  };
  const type = async (text: string) => {
    for (const char of text) {
      await input('insertText', char);
    }
  };
  const key = async (name: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: name,
      cancelable: true,
      bubbles: true,
      ...init,
    });
    surface().dispatchEvent(event);
    await flush();
    return event;
  };
  /** Puts the browser's caret in the `block`-th text block, `offset` characters in. */
  const caretAt = async (
    block: number,
    offset: number,
    end?: { block: number; offset: number },
  ) => {
    const elements =
      surface().querySelectorAll<HTMLElement>('[data-rte-block]');
    const place = (element: HTMLElement, at: number) => {
      const holder =
        element.querySelector<HTMLElement>('[data-rte-text]') ?? element;
      let left = at;
      const walker = document.createTreeWalker(holder, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode() as Text | null;
      while (node) {
        if (left <= node.data.length) {
          return { node: node as Node, offset: left };
        }
        left -= node.data.length;
        node = walker.nextNode() as Text | null;
      }
      return { node: holder as Node, offset: 0 };
    };
    surface().focus();
    const a = place(present(elements[block]), offset);
    const f = end ? place(present(elements[end.block]), end.offset) : a;
    document
      .getSelection()
      ?.setBaseAndExtent(a.node, a.offset, f.node, f.offset);
    document.dispatchEvent(new Event('selectionchange'));
    await flush();
  };
  const texts = () =>
    Array.from(surface().querySelectorAll<HTMLElement>('[data-rte-text]')).map(
      (element) => element.textContent,
    );
  return {
    ...h,
    input,
    type,
    key,
    caretAt,
    texts,
    host: h.fixture.componentInstance,
  };
}

const html = (h: { host: Host }) => h.host.value();

describe('AndesRichTextEditor: structure and accessibility', () => {
  it('is a labelled multiline textbox with a toolbar', async () => {
    const { surface, root } = await setup();

    expect(surface().getAttribute('role')).toBe('textbox');
    expect(surface().getAttribute('aria-multiline')).toBe('true');
    expect(surface().getAttribute('aria-label')).toBe('Notes');
    expect(surface().getAttribute('contenteditable')).toBe('true');
    expect(surface().tabIndex).toBe(0);
    expect(
      root.querySelector('[role="toolbar"]')?.getAttribute('aria-label'),
    ).toBe('Text formatting');
  });

  it('describes how to leave the editor with Tab, and announces changes in a live region', async () => {
    const { surface, root } = await setup();
    const hint = root.querySelector(
      `#${surface().getAttribute('aria-describedby')?.split(' ')[0]}`,
    );

    expect(hint?.textContent).toContain('Escape then Tab');
    expect(
      root.querySelector('[role="status"][aria-live="polite"]'),
    ).not.toBeNull();
  });

  it('shows the placeholder only while empty and marks it aria-placeholder', async () => {
    const { surface, root, type, editor } = await setup();

    expect(
      root.querySelector('.andes-rte__placeholder')?.textContent,
    ).toContain('Write something');
    expect(surface().getAttribute('aria-placeholder')).toBe('Write something');
    editor.focus();
    await type('a');

    expect(root.querySelector('.andes-rte__placeholder')).toBeNull();
  });

  it('keeps every block directional by its own text (right-to-left friendly)', async () => {
    const { surface, editor, type } = await setup();
    editor.focus();
    await type('שלום');

    expect(
      surface().querySelector('[data-rte-text]')?.getAttribute('dir'),
    ).toBe('auto');
  });

  it('is read-only: focusable, not editable, announced as read-only', async () => {
    const { host, flush, surface, input } = await setup();
    host.value.set('<p>kept</p>');
    host.readonly.set(true);
    await flush();

    expect(surface().getAttribute('contenteditable')).toBeNull();
    expect(surface().getAttribute('aria-readonly')).toBe('true');
    expect(surface().tabIndex).toBe(0);
    const event = await input('insertText', 'x');

    expect(event.defaultPrevented).toBe(true);
    expect(host.value()).toBe('<p>kept</p>');
  });

  it('is disabled: out of the tab order, announced as disabled, toolbar off', async () => {
    const { host, flush, surface, root } = await setup();
    host.disabled.set(true);
    await flush();

    expect(surface().getAttribute('contenteditable')).toBeNull();
    expect(surface().getAttribute('aria-disabled')).toBe('true');
    expect(surface().hasAttribute('tabindex')).toBe(false);
    expect(
      root.querySelectorAll('[role="toolbar"] button:not([disabled])').length,
    ).toBe(0);
  });
});

describe('AndesRichTextEditor: typing', () => {
  it('writes what is typed to the document and to the value, and keeps the DOM equal to the model', async () => {
    const { host, type, editor, texts } = await setup();
    editor.focus();
    await type('Hello');

    expect(texts()).toEqual(['Hello']);
    expect(html(host ? { host } : { host })).toBe('<p>Hello</p>');
  });

  it('puts the caret after the typed text, so typing carries on in order', async () => {
    const { type, editor, texts } = await setup();
    editor.focus();
    await type('abc');
    const selection = document.getSelection();

    expect(selection?.isCollapsed).toBe(true);
    expect(selection?.focusOffset).toBe(3);
    await type('d');

    expect(texts()).toEqual(['abcd']);
  });

  it('splits on Enter, joins on Backspace and breaks a line on Shift+Enter', async () => {
    const { host, type, input, editor, texts } = await setup();
    editor.focus();
    await type('ab');
    await input('insertParagraph');
    await type('cd');

    expect(texts()).toEqual(['ab', 'cd']);
    await input('insertLineBreak');
    await type('e');

    expect(host.value()).toBe('<p>ab</p><p>cd<br>e</p>');
    await input('deleteContentBackward');
    await input('deleteContentBackward');
    await input('deleteContentBackward');

    expect(texts()).toEqual(['ab', 'c']);
    await input('deleteWordBackward');
    await input('deleteContentBackward');

    expect(texts()).toEqual(['ab']);
  });

  it('renders marks as styled runs and keeps text nodes exactly the text', async () => {
    const { host, flush, surface, texts } = await setup();
    host.value.set(
      '<p>a <strong>b</strong> <em>c</em> <a href="https://x.example">d</a></p>',
    );
    await flush();

    expect(texts()).toEqual(['a b c d']);
    expect(surface().querySelector('[data-marks~="bold"]')?.textContent).toBe(
      'b',
    );
    expect(surface().querySelector('a')?.getAttribute('href')).toBe(
      'https://x.example',
    );
    expect(surface().querySelector('a')?.getAttribute('rel')).toBe(
      'noopener noreferrer',
    );
  });

  it('inserts at the caret chosen with the pointer', async () => {
    const { host, flush, type, caretAt, texts } = await setup();
    host.value.set('<p>hello</p>');
    await flush();
    await caretAt(0, 2);
    await type('XY');

    expect(texts()).toEqual(['heXYllo']);
  });

  it('replaces a selection', async () => {
    const { host, flush, type, caretAt, texts } = await setup();
    host.value.set('<p>hello world</p>');
    await flush();
    await caretAt(0, 0, { block: 0, offset: 5 });
    await type('bye');

    expect(texts()).toEqual(['bye world']);
  });

  it('leaves unsupported input types and composition alone without throwing', async () => {
    const { input, editor, host } = await setup();
    editor.focus();
    const event = await input('insertFromYank', 'x');

    expect(event.defaultPrevented).toBe(true);
    expect(host.value.length).toBeGreaterThanOrEqual(0);
  });
});

describe('AndesRichTextEditor: Markdown shortcuts while typing', () => {
  it.each([
    ['# ', 'h1'],
    ['## ', 'h2'],
    ['### ', 'h3'],
    ['> ', 'blockquote'],
    ['- ', 'ul'],
    ['1. ', 'ol'],
    ['[] ', 'ul[data-task-list]'],
  ])('%s starts a block', async (typed, selector) => {
    const { type, editor, host } = await setup();
    editor.focus();
    await type(typed);
    await type('x');

    expect(host.value()).toContain(
      selector.includes('[') ? 'data-task-list' : `<${selector}`,
    );
  });

  it('turns **text** into bold and carries on plain', async () => {
    const { type, editor, host } = await setup();
    editor.focus();
    await type('a **b** c');

    expect(host.value()).toBe('<p>a <strong>b</strong> c</p>');
  });

  it('turns --- and an opening fence into a divider and a code block on Enter', async () => {
    const { type, input, editor, host } = await setup();
    editor.focus();
    await type('---');
    await input('insertParagraph');
    await type('after');
    await input('insertParagraph');
    await type('```ts');
    await input('insertParagraph');
    await type('let a');

    expect(host.value()).toBe(
      '<hr><p>after</p><pre><code class="language-ts">let a</code></pre>',
    );
  });

  it('undoes a shortcut back to the text that was typed', async () => {
    const { type, editor, host, key } = await setup();
    editor.focus();
    await type('# ');
    expect(host.value()).toContain('<h1>');
    await key('z', { ctrlKey: true });

    expect(host.value()).toBe('<p>#</p>');
  });

  it('links an address when Space follows it', async () => {
    const { type, editor, host } = await setup();
    editor.focus();
    await type('see https://example.com now');

    expect(host.value()).toContain('<a href="https://example.com"');
    expect(host.value()).toContain('</a> now</p>');
  });

  it('can be turned off', async () => {
    const h = await setup();
    h.host.markdownShortcuts.set(false);
    await h.flush();
    h.editor.focus();
    await h.type('# x');

    expect(h.host.value()).toBe('<p># x</p>');
  });
});

describe('AndesRichTextEditor: keyboard shortcuts', () => {
  it('formats with Ctrl/Cmd+B, I, U, E and Shift+X', async () => {
    const { type, key, editor, host, caretAt } = await setup();
    editor.focus();
    await type('word');
    await caretAt(0, 0, { block: 0, offset: 4 });
    await key('b', { ctrlKey: true });
    expect(host.value()).toBe('<p><strong>word</strong></p>');
    await key('i', { metaKey: true });
    await key('u', { ctrlKey: true });
    await key('e', { ctrlKey: true });
    await key('X', { ctrlKey: true, shiftKey: true, code: 'KeyX' });

    expect(host.value()).toBe(
      '<p><strong><em><u><s><code>word</code></s></u></em></strong></p>',
    );
  });

  it('turns bold on for what is typed next with a bare caret', async () => {
    const { type, key, editor, host } = await setup();
    editor.focus();
    await type('a');
    await key('b', { ctrlKey: true });
    await type('b');
    await key('b', { ctrlKey: true });
    await type('c');

    expect(host.value()).toBe('<p>a<strong>b</strong>c</p>');
  });

  it('sets block kinds with Ctrl+Alt+digit and the list shortcuts', async () => {
    const { type, key, editor, host } = await setup();
    editor.focus();
    await type('x');
    await key('2', { ctrlKey: true, altKey: true, code: 'Digit2' });
    expect(host.value()).toBe('<h2>x</h2>');
    await key('0', { ctrlKey: true, altKey: true, code: 'Digit0' });
    await key('8', { ctrlKey: true, shiftKey: true, code: 'Digit8' });
    expect(host.value()).toBe('<ul><li>x</li></ul>');
    await key('7', { ctrlKey: true, shiftKey: true, code: 'Digit7' });
    expect(host.value()).toBe('<ol><li>x</li></ol>');
    await key('9', { ctrlKey: true, shiftKey: true, code: 'Digit9' });

    expect(host.value()).toBe(
      '<ul data-task-list><li data-checked="false">x</li></ul>',
    );
  });

  it('undoes and redoes, with typing grouped into one step', async () => {
    const { type, key, editor, host, input } = await setup();
    editor.focus();
    await type('one');
    await input('insertParagraph');
    await type('two');
    await key('z', { ctrlKey: true });
    expect(host.value()).toBe('<p>one</p><p></p>');
    await key('z', { ctrlKey: true });
    expect(host.value()).toBe('<p>one</p>');
    await key('Z', { ctrlKey: true, shiftKey: true, code: 'KeyZ' });
    expect(host.value()).toBe('<p>one</p><p></p>');
    await key('y', { ctrlKey: true });

    expect(host.value()).toBe('<p>one</p><p>two</p>');
  });

  it('undoes through the browser history input types too', async () => {
    const { type, input, editor, host } = await setup();
    editor.focus();
    await type('a');
    await input('historyUndo');

    expect(host.value()).toBe('');
    await input('historyRedo');

    expect(host.value()).toBe('<p>a</p>');
  });

  it('indents a list item with Tab and outdents with Shift+Tab, and otherwise lets Tab leave', async () => {
    const { type, key, input, editor, host } = await setup();
    editor.focus();
    await type('- a');
    await input('insertParagraph');
    await type('b');
    const tab = await key('Tab');

    expect(tab.defaultPrevented).toBe(true);
    expect(host.value()).toBe('<ul><li>a<ul><li>b</li></ul></li></ul>');
    await key('Tab', { shiftKey: true });
    expect(host.value()).toBe('<ul><li>a</li><li>b</li></ul>');
  });

  it('checks a task item with Ctrl/Cmd+Shift+Enter', async () => {
    const { type, key, editor, host } = await setup();
    editor.focus();
    await type('[] job');
    await key('Enter', { ctrlKey: true, shiftKey: true });

    expect(host.value()).toBe(
      '<ul data-task-list><li data-checked="true">job</li></ul>',
    );
  });

  it('leaves Tab alone in a paragraph, and after Escape even in a list', async () => {
    const { type, key, editor } = await setup();
    editor.focus();
    await type('plain');

    expect((await key('Tab')).defaultPrevented).toBe(false);
    await type('- x');
    await key('Escape');
    expect((await key('Tab')).defaultPrevented).toBe(false);
  });

  it('inserts two spaces for Tab in a code block', async () => {
    const { type, key, input, editor, host } = await setup();
    editor.focus();
    await type('```');
    await input('insertParagraph');
    await type('a');
    await key('Tab');

    expect(host.value()).toBe('<pre><code>a  </code></pre>');
  });

  it('emits submitted for Ctrl/Cmd+Enter, with the value', async () => {
    const { type, key, editor, host } = await setup();
    editor.focus();
    await type('ok');
    const event = await key('Enter', { ctrlKey: true });

    expect(event.defaultPrevented).toBe(true);
    expect(host.submitted).toEqual(['<p>ok</p>']);
  });

  it('moves to the toolbar with Alt+F10 and back with Escape', async () => {
    const { key, root, editor } = await setup();
    editor.focus();
    await key('F10', { altKey: true });
    const active = document.activeElement as HTMLElement;

    expect(root.querySelector('[role="toolbar"]')?.contains(active)).toBe(true);
    active.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve));

    expect(document.activeElement?.getAttribute('role')).toBe('textbox');
  });

  it('ignores the formatting shortcuts a policy forbids', async () => {
    const { type, key, editor, host, flush, caretAt } = await setup();
    host.marks.set(['bold']);
    await flush();
    editor.focus();
    await type('ab');
    await caretAt(0, 0, { block: 0, offset: 2 });
    await key('i', { ctrlKey: true });

    expect(host.value()).toBe('<p>ab</p>');
  });
});

describe('AndesRichTextEditor: clipboard', () => {
  function clipboard(data: Record<string, string>) {
    const store = { ...data };
    return {
      getData: (type: string) => store[type] ?? '',
      setData: (type: string, value: string) => {
        store[type] = value;
      },
      store,
    };
  }
  const paste = async (
    h: { surface: () => HTMLElement; flush: () => Promise<void> },
    data: Record<string, string>,
  ) => {
    const event = new Event('paste', {
      bubbles: true,
      cancelable: true,
    }) as Event & {
      clipboardData: ReturnType<typeof clipboard>;
    };
    event.clipboardData = clipboard(data);
    h.surface().dispatchEvent(event);
    await h.flush();
    return event;
  };

  it('pastes HTML reduced to the allowed tags', async () => {
    const h = await setup();
    h.editor.focus();
    await paste(h, {
      'text/html':
        '<h2 onclick="x">Title</h2><p>a <b>b</b><script>alert(1)</script><a href="javascript:alert(1)">c</a></p>',
      'text/plain': 'ignored',
    });

    expect(h.host.value()).toBe('<h2>Title</h2><p>a <strong>b</strong>c</p>');
  });

  it('pastes plain text as paragraphs, and only text when asked to', async () => {
    const h = await setup();
    h.editor.focus();
    await paste(h, { 'text/plain': 'one\ntwo' });

    expect(h.host.value()).toBe('<p>one</p><p>two</p>');
    h.host.pastePlainText.set(true);
    await h.flush();
    await paste(h, { 'text/html': '<b>bold</b>', 'text/plain': ' plain' });

    expect(h.host.value()).toBe('<p>one</p><p>two plain</p>');
  });

  it('links the selection when an address is pasted over it', async () => {
    const h = await setup();
    h.host.value.set('<p>read the docs</p>');
    await h.flush();
    await h.caretAt(0, 9, { block: 0, offset: 13 });
    await paste(h, { 'text/plain': 'https://example.com/docs' });

    expect(h.host.value()).toContain('<a href="https://example.com/docs"');
    expect(h.texts()).toEqual(['read the docs']);
  });

  it('does not link an unsafe address pasted over a selection', async () => {
    const h = await setup();
    h.host.value.set('<p>click</p>');
    await h.flush();
    await h.caretAt(0, 0, { block: 0, offset: 5 });
    await paste(h, { 'text/plain': 'javascript:alert(1)' });

    expect(h.host.value()).not.toContain('href');
  });

  it('cuts the pasted text back to the room left by maxLength', async () => {
    const h = await setup();
    h.host.maxLength.set(6);
    await h.flush();
    h.editor.focus();
    await h.type('abc');
    await paste(h, { 'text/plain': 'defghi' });

    expect(h.texts()).toEqual(['abcdef']);
  });

  it('refuses pasting while read-only', async () => {
    const h = await setup();
    h.host.readonly.set(true);
    await h.flush();
    const event = await paste(h, { 'text/plain': 'x' });

    expect(event.defaultPrevented).toBe(true);
    expect(h.host.value()).toBe('');
  });

  it('copies the selection as text, HTML and the editor format, and cuts it', async () => {
    const h = await setup();
    h.host.value.set('<p>one <strong>two</strong> three</p>');
    await h.flush();
    await h.caretAt(0, 4, { block: 0, offset: 7 });
    const data = clipboard({});
    const copy = new Event('copy', {
      bubbles: true,
      cancelable: true,
    }) as Event & { clipboardData: typeof data };
    copy.clipboardData = data;
    h.surface().dispatchEvent(copy);

    expect(copy.defaultPrevented).toBe(true);
    expect(data.store['text/plain']).toBe('two');
    expect(data.store['text/html']).toBe('<p><strong>two</strong></p>');
    expect(data.store['application/x-andes-rich-text']).toContain('"bold"');
    const cut = new Event('cut', {
      bubbles: true,
      cancelable: true,
    }) as Event & { clipboardData: typeof data };
    cut.clipboardData = clipboard({});
    h.surface().dispatchEvent(cut);
    await h.flush();

    expect(h.texts()).toEqual(['one  three']);
  });

  it('pastes what it copied with the formatting intact', async () => {
    const h = await setup();
    h.host.value.set('<p><strong>bold</strong> text</p>');
    await h.flush();
    await h.caretAt(0, 0, { block: 0, offset: 4 });
    const data = clipboard({});
    const copy = new Event('copy', {
      bubbles: true,
      cancelable: true,
    }) as Event & { clipboardData: typeof data };
    copy.clipboardData = data;
    h.surface().dispatchEvent(copy);
    await h.caretAt(0, 9);
    await paste(h, { ...data.store, 'text/html': '' });

    expect(h.host.value()).toBe(
      '<p><strong>bold</strong> text<strong>bold</strong></p>',
    );
  });
});

describe('AndesRichTextEditor: counter and limit', () => {
  it('shows the count against the limit and stops typing at maxLength', async () => {
    const h = await setup();
    h.host.maxLength.set(3);
    h.host.showCount.set(true);
    await h.flush();
    h.editor.focus();
    await h.type('abcdef');

    expect(h.texts()).toEqual(['abc']);
    expect(h.root.querySelector('.andes-rte__count')?.textContent).toBe('3/3');
    expect(
      h.root.querySelector('.andes-rte__sr[id^="andes-rich-text-count"]')
        ?.textContent,
    ).toBe('3 of 3 characters');
    expect(h.surface().getAttribute('aria-describedby')).toContain(
      'andes-rich-text-count',
    );
  });

  it('flags the editor invalid past a soft limit without blocking', async () => {
    const h = await setup();
    h.host.countMax.set(2);
    h.host.showCount.set(true);
    await h.flush();
    h.editor.focus();
    await h.type('abcd');

    expect(h.texts()).toEqual(['abcd']);
    expect(h.surface().getAttribute('aria-invalid')).toBe('true');
    expect(h.root.querySelector('.andes-rte__count--exceeded')).not.toBeNull();
  });

  it('does not let Enter pass the limit', async () => {
    const h = await setup();
    h.host.maxLength.set(2);
    await h.flush();
    h.editor.focus();
    await h.type('ab');
    await h.input('insertParagraph');

    expect(h.texts()).toEqual(['ab']);
  });
});

describe('AndesRichTextEditor: value formats', () => {
  it('writes and reads Markdown', async () => {
    const h = await setup();
    h.host.format.set('markdown');
    h.host.value.set('# Title\n\n**bold** text');
    await h.flush();

    expect(h.texts()).toEqual(['Title', 'bold text']);
    h.editor.focus({ cursor: 'end' });
    await h.type('!');

    expect(h.host.value()).toBe('# Title\n\n**bold** text!');
  });

  it('writes and reads JSON', async () => {
    const h = await setup();
    h.host.format.set('json');
    h.host.value.set(
      JSON.stringify({
        version: 1,
        blocks: [
          { type: 'paragraph', runs: [{ text: 'hi', marks: ['bold'] }] },
        ],
      }),
    );
    await h.flush();

    expect(h.texts()).toEqual(['hi']);
    h.editor.focus({ cursor: 'end' });
    await h.type('!');

    expect(JSON.parse(h.host.value()).blocks[0].runs).toEqual([
      { text: 'hi!', marks: ['bold'] },
    ]);
  });

  it('exposes the content in every format', async () => {
    const h = await setup();
    h.host.value.set('<h1>T</h1><p>a <em>b</em></p>');
    await h.flush();

    expect(h.editor.getHtml()).toBe('<h1>T</h1><p>a <em>b</em></p>');
    expect(h.editor.getMarkdown()).toBe('# T\n\na *b*');
    expect(h.editor.getText()).toBe('T\na b');
    expect(JSON.parse(h.editor.getJson()).version).toBe(1);
  });

  it('sanitises a value that is set from outside', async () => {
    const h = await setup();
    h.host.value.set(
      '<p>safe</p><script>alert(1)</script><img src=x onerror=alert(1)>',
    );
    await h.flush();

    expect(h.surface().innerHTML).not.toMatch(/script|onerror|<img/);
    expect(h.texts()).toEqual(['safe']);
  });

  it('does not reload (and so does not move the caret) for the value it just wrote', async () => {
    const h = await setup();
    h.editor.focus();
    await h.type('abc');
    const node = h.surface().querySelector('[data-rte-text]');
    await h.type('d');

    expect(h.surface().querySelector('[data-rte-text]')).toBe(node);
  });

  it('clears', async () => {
    const h = await setup();
    h.host.value.set('<p>x</p>');
    await h.flush();
    h.editor.clear();
    await h.flush();

    expect(h.host.value()).toBe('');
  });
});

describe('AndesRichTextEditor: forms', () => {
  it('works with a reactive form control', async () => {
    const h = await mount(ReactiveHost);
    const { control } = h.fixture.componentInstance;

    expect(h.surface().textContent).toBe('start');
    control.setValue('<p>changed</p>');
    await h.flush();
    expect(h.surface().textContent).toBe('changed');
    h.editor.focus({ cursor: 'end' });
    h.surface().dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertText',
        data: '!',
        cancelable: true,
        bubbles: true,
      }),
    );
    await h.flush();

    expect(control.value).toBe('<p>changed!</p>');
    expect(control.dirty).toBe(true);
  });

  it('follows disabled and touched', async () => {
    const h = await mount(ReactiveHost);
    const { control } = h.fixture.componentInstance;
    control.disable();
    await h.flush();

    expect(h.surface().getAttribute('aria-disabled')).toBe('true');
    control.enable();
    await h.flush();
    h.editor.focus();
    h.surface().dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
    );

    expect(control.touched).toBe(true);
  });

  it('works with ngModel', async () => {
    const h = await mount(ModelHost);
    await h.flush();

    expect(h.surface().textContent).toBe('Title');
    h.editor.focus({ cursor: 'end' });
    h.surface().dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertText',
        data: 's',
        cancelable: true,
        bubbles: true,
      }),
    );
    await h.flush();

    expect(h.fixture.componentInstance.model).toBe('# Titles');
  });

  it('reports empty as an empty string, so required validators work', async () => {
    const h = await mount(ReactiveHost);
    const { control } = h.fixture.componentInstance;
    control.setValue('');
    await h.flush();

    expect(h.surface().textContent).toBe('');
    expect(control.value).toBe('');
  });
});

describe('AndesRichTextEditor: events', () => {
  it('emits focused and blurred once for focus inside the editor and its toolbar', async () => {
    const h = await setup();
    h.editor.focus();
    await h.flush();
    h.root.querySelector<HTMLElement>('[role="toolbar"] button')?.focus();
    await h.flush();

    expect(h.host.events).toEqual(['focus']);
    (document.activeElement as HTMLElement).blur();
    await h.flush();

    expect(h.host.events).toEqual(['focus', 'blur']);
  });
});

describe('AndesRichTextEditor: lists, tasks and links in the page', () => {
  it('renders nested lists with their markers and levels', async () => {
    const h = await setup();
    h.host.value.set('<ol><li>a<ol><li>b</li></ol></li><li>c</li></ol>');
    await h.flush();
    const items = Array.from(h.surface().querySelectorAll('li'));

    expect(items.map((li) => li.getAttribute('data-marker'))).toEqual([
      '1.',
      'a.',
      '2.',
    ]);
    expect(items.map((li) => li.getAttribute('aria-level'))).toEqual([
      '1',
      '2',
      '1',
    ]);
    expect(items.map((li) => li.textContent)).toEqual(['a', 'b', 'c']);
  });

  it('toggles a task with its checkbox', async () => {
    const h = await setup();
    h.host.value.set(
      '<ul data-task-list><li data-checked="false">todo</li></ul>',
    );
    await h.flush();
    const box = h
      .surface()
      .querySelector<HTMLInputElement>('input[type="checkbox"]');
    box?.click();
    await h.flush();

    expect(h.host.value()).toBe(
      '<ul data-task-list><li data-checked="true">todo</li></ul>',
    );
    expect(
      h
        .surface()
        .querySelector('[contenteditable="false"]')
        ?.querySelector('andes-checkbox'),
    ).not.toBeNull();
  });

  it('keeps clicks on a link from navigating while editing and follows them when read-only', async () => {
    const h = await setup();
    h.host.value.set('<p><a href="https://x.example">go</a></p>');
    await h.flush();
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const link = h.surface().querySelector('a') as HTMLElement;
    const editing = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    link.dispatchEvent(editing);

    expect(editing.defaultPrevented).toBe(true);
    expect(open).not.toHaveBeenCalled();
    link.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
      }),
    );
    expect(open).toHaveBeenCalledWith(
      'https://x.example',
      '_blank',
      'noopener,noreferrer',
    );
    open.mockRestore();
  });

  it('shows dividers as non-editable separators', async () => {
    const h = await setup();
    h.host.value.set('<p>a</p><hr><p>b</p>');
    await h.flush();

    expect(
      h.surface().querySelector('hr')?.getAttribute('contenteditable'),
    ).toBe('false');
    expect(h.texts()).toEqual(['a', 'b']);
  });
});

describe('AndesRichTextEditor: input methods', () => {
  it('lets the browser compose, then takes the result into the document', async () => {
    const h = await setup();
    h.editor.focus();
    await h.type('a');
    h.surface().dispatchEvent(new Event('compositionstart', { bubbles: true }));
    const text = document
      .createTreeWalker(
        h.surface().querySelector('[data-rte-text]') as Node,
        NodeFilter.SHOW_TEXT,
      )
      .nextNode() as Text;
    text.data = 'aこん';
    document
      .getSelection()
      ?.setBaseAndExtent(text, text.data.length, text, text.data.length);
    const beforeinput = await h.input('insertCompositionText', 'こん');

    expect(beforeinput.defaultPrevented).toBe(false);
    h.surface().dispatchEvent(new Event('compositionend', { bubbles: true }));
    await h.flush();

    expect(h.host.value()).toBe('<p>aこん</p>');
    expect(h.texts()).toEqual(['aこん']);
  });
});

describe('AndesRichTextEditor: right-to-left', () => {
  it('moves along the toolbar the other way', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Directionality,
          useValue: { value: 'rtl', change: of('rtl') },
        },
      ],
    });
    const h = await mount(Host);
    const buttons = Array.from(
      h.root.querySelectorAll<HTMLButtonElement>(
        '[data-rte-tool] button, button[data-rte-tool]',
      ),
    );
    const first = buttons.find((b) => b.tabIndex === 0) as HTMLButtonElement;
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(document.activeElement).not.toBe(first);
  });
});
