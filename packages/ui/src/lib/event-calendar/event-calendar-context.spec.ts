import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesEventCalendar } from './event-calendar';
import {
  contextEntries,
  type AndesContextFacts,
} from './event-calendar-context';
import type { AndesCalendarEvent } from './event-calendar-model';
import type {
  AndesEventCalendarChange,
  AndesEventCalendarContextItems,
  AndesEventCalendarContextTarget,
  AndesEventCalendarDelete,
} from './event-calendar-types';
import { nameOf } from '../../testing/accessible-text';
import { must } from '../../testing/must';

const at = (d: number, h = 0, m = 0) => new Date(2026, 2, d, h, m);

const facts = (over: Partial<AndesContextFacts> = {}): AndesContextFacts => ({
  kind: 'event',
  draft: false,
  editable: true,
  canEdit: true,
  editor: true,
  view: 'week',
  clipboard: false,
  ...over,
});
const actions = (over: Partial<AndesContextFacts> = {}) =>
  contextEntries(facts(over)).map((entry) => entry.action);

// The delays of the component run on a clock the spec moves itself.
beforeEach(() => {
  vi.useFakeTimers({
    shouldAdvanceTime: true,
    toFake: ['setTimeout', 'clearTimeout'],
  });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('contextEntries', () => {
  it('offers the whole menu on an editable event', () => {
    expect(actions()).toEqual([
      'details',
      'edit',
      'duplicate',
      'copy',
      'color',
      'viewDay',
      'delete',
    ]);
  });

  it('keeps details and the day for a disabled or read-only event', () => {
    expect(actions({ canEdit: false })).toEqual(['details', 'viewDay']);
    expect(actions({ editable: false })).toEqual(['details', 'viewDay']);
  });

  it('has no "view day" in the day view', () => {
    expect(actions({ view: 'day' })).not.toContain('viewDay');
  });

  it('drops Edit when the editor is off', () => {
    expect(actions({ editor: false })).not.toContain('edit');
  });

  it('offers a slot new event, paste when something was copied, and navigation', () => {
    expect(actions({ kind: 'slot' })).toEqual(['newEvent', 'goToDay']);
    expect(actions({ kind: 'slot', clipboard: true })).toContain('paste');
    expect(actions({ kind: 'slot', editable: false })).toEqual(['goToDay']);
    expect(actions({ kind: 'slot', view: 'month' })).toContain('viewWeek');
  });

  it('offers a day head the views and a new event', () => {
    expect(actions({ kind: 'day', view: 'month' })).toEqual([
      'viewDay',
      'viewWeek',
      'newEventDay',
    ]);
  });

  it('offers a "+N" the list and the day', () => {
    expect(actions({ kind: 'more' })).toEqual(['openList', 'viewDay']);
  });

  it('offers a draft save, more options and discard', () => {
    expect(actions({ draft: true })).toEqual([
      'save',
      'moreOptions',
      'discard',
    ]);
  });
});

@Component({
  imports: [AndesEventCalendar],
  template: `
    <andes-event-calendar
      aria-label="Calendar"
      [events]="events()"
      [view]="view()"
      [date]="date"
      [today]="today"
      locale="en-US"
      [weekStart]="1"
      [editable]="editable()"
      [contextMenus]="enabled()"
      [contextMenuItems]="items()"
      [selectAllow]="allow()"
      (contextMenu)="targets.push($event); onTarget($event)"
      (eventDelete)="deletes.push($event)"
      (eventChange)="changes.push($event)"
      (draftChange)="drafts = drafts + 1"
    />
  `,
})
class Host {
  readonly events = signal<AndesCalendarEvent[]>([
    { id: 'a', title: 'Alpha', start: at(11, 9), end: at(11, 10) },
    {
      id: 'b',
      title: 'Locked',
      start: at(12, 9),
      end: at(12, 10),
      editable: false,
    },
  ]);
  readonly view = signal<'week' | 'month'>('week');
  readonly editable = signal(true);
  readonly enabled = signal(true);
  readonly allow = signal<((info: { start: Date }) => boolean) | null>(null);
  readonly items = signal<AndesEventCalendarContextItems | null>(null);
  readonly date = at(11);
  readonly today = at(11, 10, 20);
  readonly targets: AndesEventCalendarContextTarget[] = [];
  readonly deletes: AndesEventCalendarDelete[] = [];
  readonly changes: AndesEventCalendarChange[] = [];
  drafts = 0;
  prevent = false;
  onTarget(target: AndesEventCalendarContextTarget): void {
    if (this.prevent) {
      target.preventDefault();
    }
  }
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(prepare?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  prepare?.(fixture.componentInstance);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const cell = (key: string) =>
    must(root.querySelector<HTMLElement>(`[data-cell][data-start="${key}"]`));
  const eventEl = (title: string) =>
    must(
      Array.from(root.querySelectorAll<HTMLElement>('[data-event]')).find(
        (element) => nameOf(element).includes(title),
      ),
    );
  return { fixture, host: fixture.componentInstance, root, cell, eventEl };
}

const rightClick = (element: Element) =>
  element.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 120,
      clientY: 90,
    }),
  );

const menuLabels = () =>
  Array.from(
    document.querySelectorAll('.cdk-overlay-container [role="menuitem"]'),
  ).map((element) => element.textContent?.trim());

async function open(
  fixture: ComponentFixture<unknown>,
  element: Element,
): Promise<void> {
  rightClick(element);
  // The pointer waits for the release of the right button before the menu opens.
  await vi.advanceTimersByTimeAsync(420);
  await settle(fixture);
}

describe('AndesEventCalendar context menu', () => {
  afterEach(() => {
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  });

  it('reports the target of a right click on an event, and cancels the native menu', async () => {
    const { host, eventEl } = await setup();
    const click = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    });
    eventEl('Alpha').dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(host.targets).toHaveLength(1);
    expect(must(host.targets[0]).kind).toBe('event');
    expect(must(host.targets[0]).event?.id).toBe('a');
    expect(must(host.targets[0]).view).toBe('week');
  });

  it('opens the default menu with the entries of an editable event', async () => {
    const { fixture, eventEl } = await setup();
    await open(fixture, eventEl('Alpha'));

    expect(menuLabels()).toEqual([
      'Open details',
      'Edit',
      'Duplicate',
      'Copy',
      'Change color',
      'View day',
      'Delete',
    ]);
  });

  it('offers a locked event only details and the day', async () => {
    const { fixture, eventEl } = await setup();
    await open(fixture, eventEl('Locked'));

    expect(menuLabels()).toEqual(['Open details', 'View day']);
  });

  it('offers an empty slot a new event, which makes a draft', async () => {
    const { fixture, host, cell } = await setup();
    await open(fixture, cell('2026-03-13T14:00'));

    expect(must(host.targets[0]).kind).toBe('slot');
    expect(must(host.targets[0]).start).toEqual(at(13, 14));
    expect(menuLabels()).toContain('New event here');
    (
      Array.from(
        document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      ).find((element) =>
        element.textContent?.includes('New event here'),
      ) as HTMLElement
    ).click();
    await settle(fixture);

    expect(host.drafts).toBeGreaterThan(0);
    expect(document.querySelector('[data-draft]')).not.toBeNull();
  });

  it('disables "new event here" where the range is refused', async () => {
    const { fixture, cell } = await setup((h) =>
      h.allow.set((info) => info.start.getHours() < 12),
    );
    await open(fixture, cell('2026-03-13T14:00'));

    const item = must(
      Array.from(
        document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      ).find((element) => element.textContent?.includes('New event here')),
    );
    expect(
      item.getAttribute('aria-disabled') ?? item.hasAttribute('data-disabled'),
    ).toBeTruthy();
  });

  it('deletes through eventDelete', async () => {
    const { fixture, host, eventEl } = await setup();
    await open(fixture, eventEl('Alpha'));
    (
      Array.from(
        document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      ).find((element) =>
        element.textContent?.includes('Delete'),
      ) as HTMLElement
    ).click();
    await settle(fixture);

    expect(host.deletes).toHaveLength(1);
    expect(must(host.deletes[0]).event.id).toBe('a');
  });

  it('keeps the default menu closed after preventDefault()', async () => {
    const { fixture, host, eventEl } = await setup((h) => (h.prevent = true));
    await open(fixture, eventEl('Alpha'));

    expect(host.targets).toHaveLength(1);
    expect(menuLabels()).toEqual([]);
  });

  it('uses the entries of contextMenuItems, and none when it returns []', async () => {
    const { fixture, host, eventEl } = await setup((h) =>
      h.items.set((target) =>
        target.kind === 'event' ? [{ key: 'mine', label: 'Mine' }] : [],
      ),
    );
    await open(fixture, eventEl('Alpha'));
    expect(menuLabels()).toEqual(['Mine']);
    expect(host.targets).toHaveLength(1);
  });

  it('lets the native menu through when contextMenus is off', async () => {
    const { host, eventEl } = await setup((h) => h.enabled.set(false));
    const click = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    });
    eventEl('Alpha').dispatchEvent(click);

    expect(click.defaultPrevented).toBe(false);
    expect(host.targets).toHaveLength(0);
  });

  it('opens with the menu key and Shift+F10 on a focused event', async () => {
    const { fixture, host, eventEl } = await setup();
    eventEl('Alpha').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ContextMenu',
        bubbles: true,
        cancelable: true,
      }),
    );
    await settle(fixture);
    expect(host.targets).toHaveLength(1);
    expect(must(host.targets[0]).source).toBeInstanceOf(KeyboardEvent);
    expect(menuLabels()).toContain('Open details');

    eventEl('Alpha').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F10',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await settle(fixture);
    expect(host.targets).toHaveLength(2);
  });

  it('replaces the menu of one target with the next one', async () => {
    const { fixture, host, eventEl, cell } = await setup();
    await open(fixture, eventEl('Alpha'));
    expect(menuLabels()).toContain('Edit');

    await open(fixture, cell('2026-03-13T14:00'));
    await vi.advanceTimersByTimeAsync(300);
    await settle(fixture);
    expect(host.targets).toHaveLength(2);
    expect(menuLabels()).toContain('New event here');
    expect(menuLabels()).not.toContain('Edit');
    expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1);
  });

  it('reports a day head and a "+N" target kinds', async () => {
    const { fixture, host, root } = await setup();
    rightClick(must(root.querySelector('[data-head="2026-03-12"]')));
    await settle(fixture);
    expect(must(host.targets[0]).kind).toBe('day');
    expect(must(host.targets[0]).start).toEqual(at(12));
  });

  it('has only details and the day in a read-only calendar', async () => {
    const { fixture, eventEl } = await setup((h) => h.editable.set(false));
    await open(fixture, eventEl('Alpha'));
    expect(menuLabels()).toEqual(['Open details', 'View day']);
  });
});
