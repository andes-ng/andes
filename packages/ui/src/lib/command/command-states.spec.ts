import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesCommand } from './command';
import { AndesCommandDialog } from './command-dialog';
import type { AndesCommandEntry, AndesCommandItem } from './command-types';

const ENTRIES: AndesCommandEntry[] = [
  { value: 'home', label: 'Home', shortcut: 'G H' },
  {
    value: 'projects',
    label: 'Projects',
    children: [{ value: 'alpha', label: 'Alpha' }],
  },
];

@Component({
  imports: [AndesCommand],
  template: `
    <andes-command
      [items]="items"
      [(pages)]="pages"
      [(search)]="search"
      [showHints]="hints()"
      [loading]="loading()"
      [errorText]="error()"
      [searchDebounce]="100"
      (searchSettled)="settled.push($event)"
    />
  `,
})
class Host {
  readonly items = ENTRIES;
  readonly pages = signal<readonly AndesCommandItem[]>([]);
  readonly search = signal('');
  readonly hints = signal(true);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly settled: string[] = [];
}

@Component({
  imports: [AndesCommandDialog],
  template: `<andes-command-dialog [items]="items" [open]="true" showHints />`,
})
class DialogHost {
  readonly items = ENTRIES;
}

function create<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  const flush = () => {
    fixture.detectChanges();
    fixture.detectChanges();
  };
  flush();
  return {
    host: fixture.componentInstance,
    root: fixture.nativeElement as HTMLElement,
    flush,
  };
}

const hints = (root: ParentNode) =>
  Array.from(
    root.querySelectorAll('[data-slot="command-hints"] > span'),
    (hint) => hint.lastChild?.textContent?.trim(),
  );

const status = (root: ParentNode) =>
  root
    .querySelector('[role="status"].andes-command__live')
    ?.textContent?.trim();

describe('AndesCommand key hints', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('stay out unless asked for', () => {
    const ctx = create(Host);
    ctx.host.hints.set(false);
    ctx.flush();

    expect(ctx.root.querySelector('[data-slot="command-hints"]')).toBeNull();
  });

  it('name the keys that move and select, drawn as key caps', () => {
    const ctx = create(Host);
    const footer = ctx.root.querySelector('[data-slot="command-hints"]');

    expect(hints(ctx.root)).toEqual(['Navigate', 'Select']);
    expect(footer?.querySelectorAll('andes-kbd')).toHaveLength(3);
  });

  it('add the way back on a nested page', () => {
    const ctx = create(Host);
    ctx.host.pages.set([ENTRIES[1] as AndesCommandItem]);
    ctx.flush();

    expect(hints(ctx.root)).toEqual(['Navigate', 'Select', 'Back']);
  });

  it('add the way out of a dialog', () => {
    create(DialogHost);

    expect(hints(document.body)).toEqual(['Navigate', 'Select', 'Close']);
  });
});

describe('AndesCommand built from Andes parts', () => {
  it('draws shortcuts, the spinner and the back button with them', () => {
    const ctx = create(Host);
    expect(
      ctx.root.querySelectorAll('.andes-command__shortcut andes-kbd'),
    ).toHaveLength(2);

    ctx.host.loading.set(true);
    ctx.host.pages.set([ENTRIES[1] as AndesCommandItem]);
    ctx.flush();

    expect(ctx.root.querySelector('andes-spinner')).not.toBeNull();
    expect(
      ctx.root.querySelector('andes-button button[aria-label="Back"]'),
    ).not.toBeNull();
  });
});

describe('AndesCommand server search', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function type(ctx: ReturnType<typeof create<Host>>, text: string) {
    ctx.host.search.set(text);
    ctx.flush();
  }

  it('reports the search once typing pauses', () => {
    const ctx = create(Host);
    type(ctx, 'a');
    vi.advanceTimersByTime(60);
    type(ctx, 'ac');
    vi.advanceTimersByTime(99);
    expect(ctx.host.settled).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(ctx.host.settled).toEqual(['ac']);
  });

  it('says nothing about the search it started with, and reports clearing it', () => {
    const ctx = create(Host);
    vi.advanceTimersByTime(500);
    type(ctx, 'a');
    vi.advanceTimersByTime(100);
    type(ctx, '');
    vi.advanceTimersByTime(100);

    expect(ctx.host.settled).toEqual(['a', '']);
  });

  it('shows and announces an error instead of the list', () => {
    const ctx = create(Host);
    ctx.host.error.set('Search failed');
    ctx.flush();

    expect(
      ctx.root.querySelector('.andes-command__error')?.textContent?.trim(),
    ).toBe('Search failed');
    expect(
      ctx.root.querySelector<HTMLElement>('[role="listbox"]')?.hidden,
    ).toBe(true);
    expect(ctx.root.querySelectorAll('[role="option"]')).toHaveLength(0);
    expect(status(ctx.root)).toBe('Search failed');
  });

  it('shows the loading row while a retry is on its way', () => {
    const ctx = create(Host);
    ctx.host.error.set('Search failed');
    ctx.host.loading.set(true);
    ctx.flush();

    expect(ctx.root.querySelector('.andes-command__error')).toBeNull();
    expect(ctx.root.querySelector('andes-spinner')).not.toBeNull();
  });
});
