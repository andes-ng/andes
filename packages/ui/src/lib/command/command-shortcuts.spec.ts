import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesCommand } from './command';
import { AndesCommandDialog } from './command-dialog';
import type {
  AndesCommandEntry,
  AndesCommandSelectEvent,
} from './command-types';

const ran: string[] = [];
const run = (item: { value: string }) => ran.push(item.value);

const ENTRIES: AndesCommandEntry[] = [
  {
    heading: 'Actions',
    items: [
      { value: 'new', label: 'New order', shortcut: 'Mod+J', action: run },
      { value: 'dash', label: 'Dashboard', shortcut: 'G D', action: run },
      { value: 'orders', label: 'Orders', shortcut: ['G', 'O'], action: run },
      {
        value: 'locked',
        label: 'Locked',
        shortcut: 'Mod+L',
        disabled: true,
        action: run,
      },
    ],
  },
  {
    value: 'projects',
    label: 'Projects',
    shortcut: 'G P',
    children: [
      { value: 'alpha', label: 'Alpha', shortcut: 'Mod+1', action: run },
    ],
  },
];

@Component({
  imports: [AndesCommand],
  template: `
    <input id="field" />
    <andes-command
      [items]="items"
      [autoFocus]="false"
      [itemShortcuts]="enabled()"
      (itemSelected)="selected.push($event)"
    />
  `,
})
class InlineHost {
  readonly items = ENTRIES;
  readonly enabled = signal(true);
  readonly selected: AndesCommandSelectEvent[] = [];
}

@Component({
  imports: [AndesCommandDialog],
  template: `
    <input id="field" />
    <div aria-modal="true"><button type="button" id="other">x</button></div>
    <andes-command-dialog
      [(open)]="open"
      [items]="items"
      [itemShortcuts]="enabled()"
      (itemSelected)="selected.push($event)"
    />
  `,
})
class DialogHost {
  readonly items = ENTRIES;
  readonly open = signal(false);
  readonly enabled = signal(true);
  readonly selected: AndesCommandSelectEvent[] = [];
}

describe('AndesCommand item shortcuts', () => {
  const sizes = (['offsetWidth', 'offsetHeight'] as const).map(
    (prop) =>
      [
        prop,
        Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop),
      ] as const,
  );

  beforeAll(() => {
    for (const [prop] of sizes) {
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get: () => 1,
      });
    }
  });

  afterAll(() => {
    for (const [prop, descriptor] of sizes) {
      if (descriptor) {
        Object.defineProperty(HTMLElement.prototype, prop, descriptor);
      }
    }
  });

  beforeEach(() => {
    ran.length = 0;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  function create<T>(type: new () => T) {
    const fixture = TestBed.createComponent(type);
    document.body.appendChild(fixture.nativeElement as HTMLElement);
    const flush = () => {
      fixture.detectChanges();
      fixture.detectChanges();
    };
    flush();
    const press = (
      key: string,
      init: KeyboardEventInit = {},
      selector?: string,
    ) => {
      const target = selector
        ? (document.querySelector(selector) as HTMLElement)
        : document.body;
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      target.dispatchEvent(event);
      flush();
      return event;
    };
    return { host: fixture.componentInstance, flush, press };
  }

  describe('inline, where the palette is always open', () => {
    it('runs a modifier combination from anywhere on the page', () => {
      const ctx = create(InlineHost);
      const event = ctx.press('j', { ctrlKey: true });

      expect(ran).toEqual(['new']);
      expect(ctx.host.selected.map((s) => s.item.value)).toEqual(['new']);
      expect(event.defaultPrevented).toBe(true);
    });

    it('runs a combination typed in a text field', () => {
      const ctx = create(InlineHost);
      ctx.press('j', { ctrlKey: true }, '#field');

      expect(ran).toEqual(['new']);
    });

    it('reports the pages that lead to a nested item', () => {
      const ctx = create(InlineHost);
      ctx.press('1', { ctrlKey: true });

      expect(ctx.host.selected[0]?.pages.map((p) => p.value)).toEqual([
        'projects',
      ]);
    });

    it('leaves sequences alone', () => {
      const ctx = create(InlineHost);
      ctx.press('g');
      ctx.press('d');

      expect(ran).toEqual([]);
    });

    it('never runs a disabled item', () => {
      const ctx = create(InlineHost);
      const event = ctx.press('l', { ctrlKey: true });

      expect(ran).toEqual([]);
      expect(event.defaultPrevented).toBe(false);
    });

    it('can be turned off', () => {
      const ctx = create(InlineHost);
      ctx.host.enabled.set(false);
      ctx.flush();
      ctx.press('j', { ctrlKey: true });

      expect(ran).toEqual([]);
    });
  });

  describe('in a dialog', () => {
    it('runs a combination while closed', () => {
      const ctx = create(DialogHost);
      ctx.press('j', { ctrlKey: true });

      expect(ran).toEqual(['new']);
      expect(ctx.host.selected.map((s) => s.item.value)).toEqual(['new']);
      expect(ctx.host.open()).toBe(false);
    });

    it('runs a combination once while open, and closes', () => {
      const ctx = create(DialogHost);
      ctx.host.open.set(true);
      ctx.flush();
      ctx.press('j', { ctrlKey: true }, '.andes-command__input');

      expect(ran).toEqual(['new']);
      expect(ctx.host.selected).toHaveLength(1);
      expect(ctx.host.open()).toBe(false);
    });

    it('runs a sequence while closed, written as text or as keys', () => {
      const ctx = create(DialogHost);
      ctx.press('g');
      ctx.press('d');
      ctx.press('g');
      ctx.press('o');

      expect(ran).toEqual(['dash', 'orders']);
    });

    it('takes no sequence from a text field', () => {
      const ctx = create(DialogHost);
      ctx.press('g', {}, '#field');
      ctx.press('d', {}, '#field');

      expect(ran).toEqual([]);
    });

    it('takes no sequence while open', () => {
      const ctx = create(DialogHost);
      ctx.host.open.set(true);
      ctx.flush();
      ctx.press('g', {}, '.andes-command__list');
      ctx.press('d', {}, '.andes-command__list');

      expect(ran).toEqual([]);
    });

    it('takes nothing from inside another modal while closed', () => {
      const ctx = create(DialogHost);
      ctx.press('j', { ctrlKey: true }, '#other');

      expect(ran).toEqual([]);
    });

    it('opens on the page of an item with children', () => {
      const ctx = create(DialogHost);
      ctx.press('g');
      ctx.press('p');

      expect(ctx.host.open()).toBe(true);
      expect(
        document.querySelector('[role="option"]')?.getAttribute('data-value'),
      ).toBe('alpha');
    });

    it('marks the search box as what takes focus, not the back button', () => {
      const ctx = create(DialogHost);
      ctx.press('g');
      ctx.press('p');

      expect(
        document.querySelector('[cdkFocusInitial]')?.getAttribute('role'),
      ).toBe('combobox');
    });

    it('can be turned off', () => {
      const ctx = create(DialogHost);
      ctx.host.enabled.set(false);
      ctx.flush();
      ctx.press('j', { ctrlKey: true });

      expect(ran).toEqual([]);
    });
  });
});
