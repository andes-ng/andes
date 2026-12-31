import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesCommand } from './command';
import { AndesCommandDialog } from './command-dialog';
import type {
  AndesCommandEntry,
  AndesCommandSelectEvent,
} from './command-types';

const ENTRIES: AndesCommandEntry[] = [
  {
    heading: 'Go to',
    items: [
      { value: 'home', label: 'Home' },
      { value: 'orders', label: 'Orders', shortcut: 'Mod+J' },
      { value: 'stock', label: 'Stock' },
    ],
  },
  {
    value: 'projects',
    label: 'Projects',
    children: [{ value: 'alpha', label: 'Alpha' }],
  },
];

const KEY = 'andes-spec-recent';

@Component({
  imports: [AndesCommand],
  template: `<andes-command
    [items]="items"
    [recentKey]="key()"
    [maxRecent]="2"
    [(search)]="search"
    (itemSelected)="selected.push($event)"
  />`,
})
class Host {
  readonly items = ENTRIES;
  readonly key = signal<string | null>(KEY);
  readonly search = signal('');
  readonly selected: AndesCommandSelectEvent[] = [];
}

@Component({
  imports: [AndesCommandDialog],
  template: `<andes-command-dialog [items]="items" recentKey="${KEY}" />`,
})
class DialogHost {
  readonly items = ENTRIES;
}

describe('AndesCommand recent items', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  function create() {
    const fixture = TestBed.createComponent(Host);
    const flush = () => {
      fixture.detectChanges();
      fixture.detectChanges();
    };
    flush();
    TestBed.tick();
    flush();
    const root = fixture.nativeElement as HTMLElement;
    const options = () =>
      Array.from(root.querySelectorAll<HTMLElement>('[role="option"]'));
    const pick = (value: string) => {
      options()
        .find((option) => option.dataset['value'] === value)
        ?.click();
      flush();
    };
    const recent = () => {
      const group = root.querySelector('[role="group"]');
      return group?.firstElementChild?.textContent?.trim() === 'Recent'
        ? Array.from(
            group.querySelectorAll<HTMLElement>('[role="option"]'),
            (option) => option.dataset['value'],
          )
        : [];
    };
    return { host: fixture.componentInstance, flush, pick, recent };
  }

  it('lists what was picked, latest first, up to the limit', () => {
    const ctx = create();
    ctx.pick('home');
    ctx.pick('orders');
    ctx.pick('stock');
    expect(ctx.recent()).toEqual(['stock', 'orders']);

    ctx.pick('orders');
    expect(ctx.recent()).toEqual(['orders', 'stock']);
  });

  it('keeps them in the browser for the next time', () => {
    create().pick('stock');

    expect(JSON.parse(localStorage.getItem(KEY) ?? '[]')).toEqual(['stock']);
    expect(create().recent()).toEqual(['stock']);
  });

  it('starts on the latest one, so Enter repeats it', () => {
    localStorage.setItem(KEY, JSON.stringify(['stock']));
    create();

    expect(
      document
        .querySelector('[role="option"][aria-selected="true"]')
        ?.closest('[role="group"]')
        ?.firstElementChild?.textContent?.trim(),
    ).toBe('Recent');
  });

  it('keeps nothing without a key', () => {
    const ctx = create();
    ctx.host.key.set(null);
    ctx.flush();
    ctx.pick('stock');

    expect(ctx.recent()).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it('gets out of the way of a search', () => {
    const ctx = create();
    ctx.pick('stock');
    ctx.host.search.set('sto');
    ctx.flush();

    expect(ctx.recent()).toEqual([]);
  });

  it('runs a nested item from the list with the pages that led to it', () => {
    localStorage.setItem(KEY, JSON.stringify(['alpha', 'gone']));
    const ctx = create();
    expect(ctx.recent()).toEqual(['alpha']);

    ctx.pick('alpha');
    expect(ctx.host.selected[0]?.pages.map((p) => p.value)).toEqual([
      'projects',
    ]);
  });

  it('ignores what it cannot read, and works when storage is refused', () => {
    localStorage.setItem(KEY, '{not json');
    expect(create().recent()).toEqual([]);

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    const ctx = create();
    ctx.pick('home');

    expect(ctx.recent()).toEqual(['home']);
  });

  it('counts an item run by its shortcut while the dialog is closed', () => {
    const fixture = TestBed.createComponent(DialogHost);
    fixture.detectChanges();
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'j',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(JSON.parse(localStorage.getItem(KEY) ?? '[]')).toEqual(['orders']);
  });
});
