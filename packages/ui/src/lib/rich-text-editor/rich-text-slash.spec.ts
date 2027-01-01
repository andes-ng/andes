import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextSlashMenu } from './rich-text-slash';
import { present } from './present';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [readonly]="readonly()"
    [channel]="channel()"
    [variables]="variables()"
    [slashMenu]="slashMenu()"
    (blurred)="blurs = blurs + 1"
  />`,
})
class Host {
  readonly value = signal('');
  readonly readonly = signal(false);
  readonly channel = signal<string | undefined>(undefined);
  readonly variables = signal<null | { label: string; path: string }[]>(null);
  readonly slashMenu = signal<AndesRichTextSlashMenu>(true);
  blurs = 0;
}

async function setup(configure?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  configure?.(host);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await flush();
  const root: HTMLElement = fixture.nativeElement;
  const surface = () =>
    present(root.querySelector<HTMLElement>('.andes-rte__surface'));
  surface().focus();
  await flush();

  const type = async (text: string) => {
    for (const data of text) {
      surface().dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertText',
          data,
          cancelable: true,
          bubbles: true,
        }),
      );
      await flush();
    }
  };
  const menu = () =>
    document.querySelector<HTMLElement>('andes-rich-text-slash-menu');
  const search = () =>
    present(menu()?.querySelector<HTMLInputElement>('input'));
  const options = () =>
    Array.from(menu()?.querySelectorAll('[role="option"]') ?? []).map(
      (option) => option.textContent?.trim(),
    );
  const headings = () =>
    Array.from(menu()?.querySelectorAll('.andes-command__heading') ?? []).map(
      (heading) => heading.textContent?.trim(),
    );
  const filter = async (text: string) => {
    search().value = text;
    search().dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
  };
  const press = async (key: string) => {
    const event = new KeyboardEvent('keydown', {
      key,
      // The list navigation underneath reads the key code, which a real press carries.
      keyCode: key === 'ArrowDown' ? 40 : 0,
      cancelable: true,
      bubbles: true,
    });
    search().dispatchEvent(event);
    await flush();
    return event;
  };
  const text = () =>
    Array.from(surface().querySelectorAll('[data-rte-text]'))
      .map((element) => element.textContent)
      .join('|');
  /** Where the browser's caret is, as an offset into the block it is in. */
  const caret = () => document.getSelection()?.focusOffset;
  return {
    flush,
    host,
    root,
    surface,
    type,
    menu,
    search,
    options,
    headings,
    filter,
    press,
    text,
    caret,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('the "/" menu of the editor', () => {
  it('opens at the start of a line and focuses its search box', async () => {
    const h = await setup();

    await h.type('/');

    expect(h.menu()).not.toBeNull();
    expect(document.activeElement).toBe(h.search());
    expect(h.search().getAttribute('aria-label')).toBe('Insert a block');
    expect(h.search().getAttribute('role')).toBe('combobox');
    const active = h.search().getAttribute('aria-activedescendant');
    expect(document.getElementById(present(active))?.textContent).toContain(
      'Paragraph',
    );
  });

  it('opens after a space', async () => {
    const h = await setup();

    await h.type('and /');

    expect(h.menu()).not.toBeNull();
  });

  it.each(['http:/', 'a/', 'www.example.com/'])(
    'stays closed inside "%s"',
    async (typed) => {
      const h = await setup();

      await h.type(typed);

      expect(h.menu()).toBeNull();
    },
  );

  it('stays closed in a code block', async () => {
    const h = await setup((host) => host.value.set('<pre><code></code></pre>'));

    await h.type('/');

    expect(h.menu()).toBeNull();
  });

  it('stays closed inside inline code', async () => {
    const h = await setup((host) => host.value.set('<p><code>a b</code></p>'));
    const node = document
      .createTreeWalker(h.surface(), NodeFilter.SHOW_TEXT)
      .nextNode() as Text;
    expect(node.data).toBe('a b');
    document.getSelection()?.setBaseAndExtent(node, 2, node, 2);
    document.dispatchEvent(new Event('selectionchange'));
    await h.flush();

    await h.type('/');

    expect(h.menu()).toBeNull();
  });

  it('stays closed in a read-only editor', async () => {
    const h = await setup((host) => host.readonly.set(true));

    await h.type('/');

    expect(h.menu()).toBeNull();
  });

  it('stays closed when the application turns it off', async () => {
    const h = await setup((host) => host.slashMenu.set(false));

    await h.type('/');

    expect(h.menu()).toBeNull();
  });

  it('lists the blocks in groups and filters them as you type', async () => {
    const h = await setup();
    await h.type('/');

    expect(h.headings()).toEqual(['Text', 'Insert']);
    await h.filter('numbered');

    expect(h.options()).toEqual(['Numbered list']);
  });

  it('applies the block picked with the arrows and Enter', async () => {
    const h = await setup();
    await h.type('title /');

    await h.press('ArrowDown');
    await h.press('Enter');

    expect(h.menu()).toBeNull();
    expect(h.host.value()).toBe('<h1>title </h1>');
    expect(document.activeElement).toBe(h.surface());
    expect(h.caret()).toBe(6);
  });

  it('applies the block picked with a click', async () => {
    const h = await setup();
    await h.type('/');

    await h.filter('bulleted');
    present(h.menu()?.querySelector<HTMLElement>('[role="option"]')).click();
    await h.flush();

    await h.type('milk');
    expect(h.host.value()).toBe('<ul><li>milk</li></ul>');
  });

  it('leaves the "/" and what was searched on Escape', async () => {
    const h = await setup();
    await h.type('either /');
    await h.filter('or');

    await h.press('Escape');

    expect(h.menu()).toBeNull();
    expect(h.text()).toBe('either /or');
    expect(document.activeElement).toBe(h.surface());
    expect(h.caret()).toBe(10);
  });

  it('writes the space after a "/" that was not a command', async () => {
    const h = await setup();
    await h.type('yes /');

    await h.press(' ');

    expect(h.menu()).toBeNull();
    expect(h.text()).toBe('yes / ');
  });

  it('removes the "/" with Backspace on an empty search', async () => {
    const h = await setup();
    await h.type('a /');

    await h.press('Backspace');

    expect(h.menu()).toBeNull();
    expect(h.text()).toBe('a ');
  });

  it('is not a blur while the menu has the focus, and is one on leaving it', async () => {
    const h = await setup();
    await h.type('/');
    expect(h.host.blurs).toBe(0);

    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    await h.flush();

    expect(h.menu()).toBeNull();
    expect(h.host.blurs).toBe(1);
    expect(h.text()).toBe('/');
  });

  it('offers no table, image or list in an SMS', async () => {
    const h = await setup((host) => {
      host.channel.set('sms');
      host.variables.set([{ label: 'Customer', path: 'customer' }]);
    });

    await h.type('/');

    expect(h.options()).toEqual(['Variable']);
  });

  it('inserts a table where the editor allows tables', async () => {
    const h = await setup((host) => host.channel.set('email'));
    await h.type('/');

    await h.filter('table');
    await h.press('Enter');

    expect(h.surface().querySelector('table')).not.toBeNull();
    expect(h.text()).not.toContain('/');
  });

  it('opens the variable suggestions from its variable entry', async () => {
    const h = await setup((host) =>
      host.variables.set([{ label: 'Customer', path: 'customer' }]),
    );
    await h.type('/');

    await h.filter('variable');
    await h.press('Enter');

    expect(h.text()).toBe('{{');
    expect(
      document.querySelector('andes-rich-text-variable-list'),
    ).not.toBeNull();
  });

  it('lets the application add and remove entries', async () => {
    const run = vi.fn();
    let seen = '';
    const h = await setup((host) =>
      host.slashMenu.set((entries) => [
        {
          value: 'app:sign',
          label: 'Add our sign-off',
          action: () => {
            seen = h.host.value();
            run();
          },
        },
        ...entries.filter(
          (entry) => !('heading' in entry && entry.heading === 'Insert'),
        ),
      ]),
    );
    await h.type('bye /');

    expect(h.headings()).toEqual(['Text']);
    await h.press('Enter');

    expect(run).toHaveBeenCalledTimes(1);
    expect(seen).toBe('<p>bye </p>');
  });
});
