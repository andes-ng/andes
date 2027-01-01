import { readFileSync } from 'node:fs';

import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesEventCalendar } from './event-calendar';
import {
  AndesEventDraggable,
  AndesExternalEventDrag,
} from './event-calendar-external';
import type { AndesExternalEvent } from './event-calendar-external';
import type {
  AndesEventCalendarDrop,
  AndesEventCalendarReceive,
} from './event-calendar-external';
import type {
  AndesCalendarConstraint,
  AndesCalendarEvent,
  AndesCalendarResource,
  AndesEventCalendarView,
} from './event-calendar-model';
import type {
  AndesEventCalendarAllow,
  AndesEventCalendarDatesSet,
  AndesEventCalendarOverlap,
} from './event-calendar-rules';
import type { AndesEventCalendarFeed } from './event-calendar-source';
import type {
  AndesEventCalendarChange,
  AndesEventCalendarSlotSelect,
  AndesEventCalendarWorkingHours,
} from './event-calendar-types';
import { nameOf } from '../../testing/accessible-text';
import { must } from '../../testing/must';
import { plain as asValues } from '../../testing/resolve-literals';

// Wednesday 11 March 2026, 10:20.
const TODAY = new Date(2026, 2, 11, 10, 20);
const at = (d: number, h = 0, m = 0, month = 3) =>
  new Date(2026, month - 1, d, h, m);

@Component({
  imports: [AndesEventCalendar, AndesEventDraggable],
  template: `
    <button type="button" data-test="chip" [andesEventDraggable]="chip()">
      Chip
    </button>
    <andes-event-calendar
      [events]="events()"
      [eventSource]="eventSource()"
      [resources]="resources()"
      [(view)]="view"
      [(date)]="date"
      [today]="today"
      locale="en-US"
      [weekStart]="1"
      [editable]="editable()"
      [editor]="'none'"
      [minDate]="minDate()"
      [maxDate]="maxDate()"
      [businessHours]="businessHours()"
      [eventAllow]="eventAllow()"
      [selectAllow]="selectAllow()"
      [eventOverlap]="eventOverlap()"
      [selectOverlap]="selectOverlap()"
      [eventConstraint]="eventConstraint()"
      [selectConstraint]="selectConstraint()"
      [timeZone]="timeZone()"
      [droppable]="droppable()"
      (eventChange)="changes.push($event)"
      (slotSelect)="selects.push($event)"
      (loading)="loads.push($event)"
      (loadError)="errors.push($event)"
      (datesSet)="dates.push($event)"
      (externalDrop)="drops.push($event)"
      (eventReceive)="receives.push($event)"
      (eventClick)="clicks.push($event.start)"
    />
  `,
})
class Host {
  readonly events = signal<
    readonly AndesCalendarEvent[] | AndesEventCalendarFeed
  >([]);
  readonly eventSource = signal<AndesEventCalendarFeed | null>(null);
  readonly resources = signal<AndesCalendarResource[]>([]);
  readonly view = signal<AndesEventCalendarView>('week');
  readonly date = signal<Date | null>(new Date(2026, 2, 11));
  readonly today = TODAY;
  readonly editable = signal(true);
  readonly minDate = signal<Date | null>(null);
  readonly maxDate = signal<Date | null>(null);
  readonly businessHours = signal<
    | AndesEventCalendarWorkingHours
    | readonly AndesEventCalendarWorkingHours[]
    | null
  >(null);
  readonly eventAllow = signal<AndesEventCalendarAllow | null>(null);
  readonly selectAllow = signal<AndesEventCalendarAllow | null>(null);
  readonly eventOverlap = signal<boolean | AndesEventCalendarOverlap>(true);
  readonly selectOverlap = signal<boolean | AndesEventCalendarOverlap>(true);
  readonly eventConstraint = signal<AndesCalendarConstraint | null>(null);
  readonly selectConstraint = signal<AndesCalendarConstraint | null>(null);
  readonly timeZone = signal<string | null | undefined>(undefined);
  readonly droppable = signal(false);
  readonly chip = signal<AndesExternalEvent>({
    title: 'Review',
    duration: 90,
    color: 'teal',
  });

  readonly changes: AndesEventCalendarChange[] = [];
  readonly selects: AndesEventCalendarSlotSelect[] = [];
  readonly loads: boolean[] = [];
  readonly errors: unknown[] = [];
  readonly dates: AndesEventCalendarDatesSet[] = [];
  readonly drops: AndesEventCalendarDrop[] = [];
  readonly receives: AndesEventCalendarReceive[] = [];
  readonly clicks: Date[] = [];
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

async function setup(prepare?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  prepare?.(fixture.componentInstance);
  await settle(fixture);
  const host = fixture.componentInstance;
  const calendar = (fixture.nativeElement as HTMLElement).querySelector(
    'andes-event-calendar',
  ) as HTMLElement;
  const q = <T extends Element = HTMLElement>(selector: string) =>
    calendar.querySelector<T>(selector);
  const qa = <T extends Element = HTMLElement>(selector: string) =>
    Array.from(calendar.querySelectorAll<T>(selector));
  const cell = (key: string, column?: number) =>
    qa(`[data-cell][data-start="${key}"]`).find(
      (element) =>
        column === undefined ||
        element.getAttribute('data-col') === String(column),
    ) as HTMLElement;
  const eventEl = (title: string) =>
    qa('[data-event]').find((element) =>
      nameOf(element).includes(title),
    ) as HTMLElement;
  const instance = fixture.debugElement.query(By.directive(AndesEventCalendar))
    .componentInstance as AndesEventCalendar;
  return { fixture, host, calendar, q, qa, cell, eventEl, instance };
}

const down = (element: Element) =>
  element.dispatchEvent(
    new MouseEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
    }),
  );
/** The pointer comes over `element`, far enough from where it went down (at 0, 0) for a drag to begin. */
const over = (element: Element) =>
  element.dispatchEvent(
    new MouseEvent('pointerover', {
      bubbles: true,
      clientX: 40,
      clientY: 40,
    }),
  );
const up = (element: Element) =>
  element.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
const press = (element: Element, key: string, init: KeyboardEventInit = {}) =>
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
const drag = (element: Element, type: string) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
};

const design: AndesCalendarEvent = {
  id: 'review',
  title: 'Design review',
  start: at(11, 10),
  end: at(11, 11, 30),
};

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

describe('AndesEventCalendar event source', () => {
  afterEach(() => TestBed.inject(AndesExternalEventDrag).end());

  it('asks a function given as events for the days shown, and draws what it returns', async () => {
    const feed = vi.fn<AndesEventCalendarFeed>(async () => [design]);
    const { fixture, host, qa } = await setup((h) => h.events.set(feed));
    await settle(fixture);

    expect(feed).toHaveBeenCalledTimes(1);
    expect(must(feed.mock.calls[0])[0].start).toEqual(at(9));
    expect(must(feed.mock.calls[0])[0].end).toEqual(at(16));
    expect(must(feed.mock.calls[0])[0].view).toBe('week');
    expect(host.loads).toEqual([true, false]);
    expect(qa('[data-event]').length).toBeGreaterThan(0);
  });

  it('takes the function from eventSource as well, and keeps the events it is given', async () => {
    const feed = vi.fn<AndesEventCalendarFeed>(async () => [design]);
    const { fixture, qa } = await setup((h) => {
      h.events.set([
        { id: 'own', title: 'Own event', start: at(12, 9), end: at(12, 10) },
      ]);
      h.eventSource.set(feed);
    });
    await settle(fixture);

    expect(
      qa('[data-event]')
        .map((e) => nameOf(e))
        .join(),
    ).toContain('Own event');
    expect(feed).toHaveBeenCalledTimes(1);
  });

  it('shows the loading state while the request runs', async () => {
    let release: (events: AndesCalendarEvent[]) => void = () => undefined;
    const { fixture, calendar, q } = await setup((h) =>
      h.events.set(() => new Promise((resolve) => (release = resolve))),
    );

    expect(calendar.hasAttribute('data-loading')).toBe(true);
    expect(calendar.getAttribute('aria-busy')).toBe('true');
    expect(q('.andes-event-calendar__progress')).not.toBeNull();
    expect(q('[role="status"]')?.textContent).toContain('Loading events');

    release([design]);
    await settle(fixture);
    expect(calendar.hasAttribute('data-loading')).toBe(false);
    expect(q('.andes-event-calendar__progress')).toBeNull();
  });

  it('shows an error with a retry button, keeps the events, and retries', async () => {
    let attempt = 0;
    const feed: AndesEventCalendarFeed = async () => {
      attempt++;
      if (attempt === 1) {
        throw new Error('offline');
      }
      return [design];
    };
    const { fixture, host, q, qa } = await setup((h) => h.events.set(feed));
    await settle(fixture);

    expect(host.errors).toHaveLength(1);
    expect(q('andes-alert')?.textContent).toContain('could not be loaded');
    const retry = q('andes-alert andes-button') as HTMLElement;
    expect(retry.textContent).toContain('Retry');
    retry.click();
    await settle(fixture);

    expect(attempt).toBe(2);
    expect(q('andes-alert')).toBeNull();
    expect(qa('[data-event]').length).toBeGreaterThan(0);
  });

  it('waits for a quiet moment when the user steps through weeks, and asks once', async () => {
    const feed = vi.fn<AndesEventCalendarFeed>(async () => []);
    const { fixture, instance } = await setup((h) => h.events.set(feed));
    await settle(fixture);
    feed.mockClear();

    instance.next();
    instance.next();
    instance.next();
    await settle(fixture);
    expect(feed).not.toHaveBeenCalled();
    await wait(260);
    await settle(fixture);

    expect(feed).toHaveBeenCalledTimes(1);
    expect(must(feed.mock.calls[0])[0].start).toEqual(at(30));
  });

  it('does not ask again when the new range is inside what was loaded', async () => {
    const feed = vi.fn<AndesEventCalendarFeed>(async () => []);
    const { fixture, host } = await setup((h) => {
      h.events.set(feed);
      h.view.set('month');
    });
    await settle(fixture);
    host.view.set('week');
    await settle(fixture);
    await wait(200);

    expect(feed).toHaveBeenCalledTimes(1);
  });

  it('reports the days shown through datesSet, with the title', async () => {
    const { fixture, host, instance } = await setup();
    instance.next();
    await settle(fixture);

    expect(host.dates).toHaveLength(2);
    expect(must(host.dates[0]).start).toEqual(at(9));
    expect(must(host.dates[0]).view).toBe('week');
    expect(must(host.dates[0]).timeZone).toBeNull();
    expect(must(host.dates[0]).title).toContain('2026');
    expect(must(host.dates[1]).start).toEqual(at(16));
  });
});

describe('AndesEventCalendar valid range', () => {
  it('stops the arrows at the limits, and Today when today is outside', async () => {
    const { q, fixture, host } = await setup((h) => {
      h.minDate.set(at(9));
      h.maxDate.set(at(15));
    });
    const buttons = Array.from(
      (q('.andes-event-calendar__nav') as HTMLElement).querySelectorAll(
        'andes-button',
      ),
    );
    const disabled = () =>
      buttons.map(
        (b) =>
          b.hasAttribute('data-disabled') ||
          b.querySelector('button')?.disabled ||
          b.getAttribute('aria-disabled') === 'true',
      );

    expect(disabled().slice(-2)).toEqual([true, true]);
    expect(disabled().slice(-3)[0]).toBe(false);

    host.maxDate.set(at(22));
    await settle(fixture);
    expect(disabled().slice(-2)).toEqual([true, false]);
    host.minDate.set(at(20));
    await settle(fixture);
    expect(disabled()[disabled().length - 3]).toBe(true);
  });

  it('does not move past the limit when asked to', async () => {
    const { fixture, host, instance } = await setup((h) =>
      h.maxDate.set(at(15)),
    );
    instance.next();
    await settle(fixture);

    expect(host.date()).toEqual(at(11));
  });

  it('shows the nearest valid day when the date is outside', async () => {
    const { fixture, calendar } = await setup((h) => {
      h.view.set('day');
      h.minDate.set(at(20));
    });
    await settle(fixture);

    expect(calendar.querySelector('h2')?.textContent).toContain('March 20');
  });

  it('dims the days outside, and gives them no selection', async () => {
    const { fixture, host, cell } = await setup((h) => {
      h.minDate.set(at(11));
      h.maxDate.set(at(13));
    });

    expect(cell('2026-03-10T09:00', 1).hasAttribute('data-blocked')).toBe(true);
    expect(cell('2026-03-10T09:00', 1).getAttribute('aria-disabled')).toBe(
      'true',
    );
    expect(cell('2026-03-12T09:00', 3).hasAttribute('data-blocked')).toBe(
      false,
    );

    down(cell('2026-03-10T09:00', 1));
    over(cell('2026-03-10T10:00', 1));
    up(document.body);
    await settle(fixture);
    expect(host.selects).toHaveLength(0);
  });

  it('refuses to move an event to a day outside', async () => {
    const { fixture, host, eventEl, cell, calendar } = await setup((h) => {
      h.events.set([design]);
      h.maxDate.set(at(12));
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00', 4));
    await settle(fixture);
    expect(calendar.hasAttribute('data-forbidden')).toBe(true);
    up(document.body);
    await settle(fixture);

    expect(host.changes).toHaveLength(0);
    expect(calendar.hasAttribute('data-forbidden')).toBe(false);
  });

  it('dims the days outside in the month, too, and does not open them', async () => {
    const { fixture, host, qa } = await setup((h) => {
      h.view.set('month');
      h.minDate.set(at(5));
    });
    const early = qa('.andes-event-calendar__day').find((day) =>
      day.getAttribute('data-start')?.endsWith('03-03'),
    ) as HTMLElement;

    expect(early.hasAttribute('data-blocked')).toBe(true);
    (early.querySelector('[data-goto]') as HTMLElement).click();
    await settle(fixture);
    expect(host.view()).toBe('month');
  });
});

describe('AndesEventCalendar interaction rules', () => {
  const keep: AndesCalendarEvent[] = [
    design,
    { id: 'other', title: 'Planning', start: at(12, 10), end: at(12, 11) },
  ];

  it('asks eventAllow for every target of a move, and drops nothing when it says no', async () => {
    const allow = vi.fn<AndesEventCalendarAllow>(
      (info) => info.start.getDate() !== 13,
    );
    const { fixture, host, eventEl, cell, calendar } = await setup((h) => {
      h.events.set(keep);
      h.eventAllow.set(allow);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00', 4));
    await settle(fixture);
    expect(calendar.hasAttribute('data-forbidden')).toBe(true);
    expect(allow).toHaveBeenCalled();
    expect(allow.mock.calls.at(-1)?.[0]).toMatchObject({
      kind: 'move',
      allDay: false,
      event: { id: 'review' },
    });
    over(cell('2026-03-12T14:00', 3));
    await settle(fixture);
    expect(calendar.hasAttribute('data-forbidden')).toBe(false);
    up(document.body);
    await settle(fixture);

    expect(host.changes).toHaveLength(1);
    expect(must(host.changes[0]).start).toEqual(at(12, 14));
  });

  it('shows the dragged event as refused', async () => {
    const { fixture, eventEl, cell, qa } = await setup((h) => {
      h.events.set(keep);
      h.eventAllow.set(() => false);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00', 4));
    await settle(fixture);

    expect(qa('[data-event][data-dragged]')).toHaveLength(1);
    expect(
      readCss().includes(
        ':host([data-forbidden]) .andes-event-calendar__event[data-dragged]',
      ),
    ).toBe(true);
    expect(readCss().includes('cursor: not-allowed')).toBe(true);
  });

  it('refuses a keyboard move the same way', async () => {
    const { fixture, host, eventEl, calendar } = await setup((h) => {
      h.events.set(keep);
      h.eventAllow.set(() => false);
    });

    press(eventEl('Design review'), 'ArrowDown', { altKey: true });
    await settle(fixture);

    expect(host.changes).toHaveLength(0);
    expect(calendar.querySelector('[role="status"]')?.textContent).toContain(
      'not available',
    );
  });

  it('refuses a selection that selectAllow does not allow', async () => {
    const { fixture, host, cell } = await setup((h) => {
      h.selectAllow.set((info) => info.start.getHours() >= 9);
    });

    down(cell('2026-03-13T07:00', 4));
    over(cell('2026-03-13T08:00', 4));
    up(document.body);
    await settle(fixture);
    expect(host.selects).toHaveLength(0);

    down(cell('2026-03-13T09:00', 4));
    over(cell('2026-03-13T10:00', 4));
    up(document.body);
    await settle(fixture);
    expect(host.selects).toHaveLength(1);
  });

  it('keeps events from landing on each other when eventOverlap is false', async () => {
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.events.set(keep);
      h.eventOverlap.set(false);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-12T10:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(0);

    down(eventEl('Design review'));
    over(cell('2026-03-12T12:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(1);
  });

  it('asks a function for eventOverlap, and obeys an event that never overlaps', async () => {
    const rule = vi.fn<AndesEventCalendarOverlap>(() => false);
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.events.set(keep);
      h.eventOverlap.set(rule);
    });
    down(eventEl('Design review'));
    over(cell('2026-03-12T10:00', 3));
    up(document.body);
    await settle(fixture);

    expect(rule).toHaveBeenCalled();
    expect(host.changes).toHaveLength(0);

    const second = await setup((h) => {
      h.events.set([design, { ...must(keep[1]), overlap: false }]);
    });
    down(second.eventEl('Design review'));
    over(second.cell('2026-03-12T10:00', 3));
    up(document.body);
    await settle(second.fixture);
    expect(second.host.changes).toHaveLength(0);
  });

  it('keeps an event inside its own constraint: business hours', async () => {
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.businessHours.set({ from: '09:00', to: '17:00' });
      h.events.set([{ ...design, constraint: 'businessHours' }]);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-12T18:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(0);

    down(eventEl('Design review'));
    over(cell('2026-03-12T14:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(1);
  });

  it('keeps an event inside a background event named by its constraint', async () => {
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.events.set([
        { ...design, constraint: 'open' },
        {
          id: 'open',
          title: 'Open',
          start: at(12, 9),
          end: at(12, 13),
          display: 'background',
        },
      ]);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-12T15:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(0);

    down(eventEl('Design review'));
    over(cell('2026-03-12T10:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(1);
  });

  it('applies eventConstraint to events without their own, and selectConstraint to selections', async () => {
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.businessHours.set({ from: '09:00', to: '17:00' });
      h.events.set([design]);
      h.eventConstraint.set('businessHours');
      h.selectConstraint.set('businessHours');
    });

    down(eventEl('Design review'));
    over(cell('2026-03-12T19:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(0);

    down(cell('2026-03-12T19:00', 3));
    over(cell('2026-03-12T20:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.selects).toHaveLength(0);
  });

  it('keeps one event from moving or resizing with startEditable and durationEditable', async () => {
    const { fixture, host, eventEl, cell, qa } = await setup((h) => {
      h.events.set([
        { ...design, startEditable: false },
        {
          id: 'b',
          title: 'Fixed length',
          start: at(12, 10),
          end: at(12, 11),
          durationEditable: false,
        },
        {
          id: 'c',
          title: 'Frozen',
          start: at(13, 10),
          end: at(13, 11),
          editable: false,
        },
      ]);
    });

    expect(eventEl('Design review').getAttribute('data-lock')).toBe('move');
    expect(eventEl('Fixed length').getAttribute('data-lock')).toBe('resize');
    expect(eventEl('Frozen').getAttribute('data-lock')).toBe('move resize');
    expect(readCss().includes("[data-lock~='resize']")).toBe(true);

    down(eventEl('Design review'));
    over(cell('2026-03-12T14:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(0);

    down(eventEl('Fixed length'));
    over(cell('2026-03-12T14:00', 3));
    up(document.body);
    await settle(fixture);
    expect(host.changes).toHaveLength(1);

    // An event that is not editable has no handle, and the keyboard cannot move it.
    expect(
      qa('[data-event]')
        .filter((e) => nameOf(e).includes('Frozen'))
        .flatMap((e) => Array.from(e.querySelectorAll('[data-handle]'))),
    ).toHaveLength(0);
    press(eventEl('Frozen'), 'ArrowDown', { altKey: true });
    await settle(fixture);
    expect(host.changes).toHaveLength(1);
  });
});

describe('AndesEventCalendar business hours', () => {
  it('shades the time outside several ranges, per weekday, with a gap at lunch', async () => {
    const { cell } = await setup((h) =>
      h.businessHours.set([
        { from: '09:00', to: '13:00', days: [1, 2, 3, 4, 5] },
        { from: '14:00', to: '18:00', days: [1, 2, 3, 4, 5] },
        { from: '10:00', to: '12:00', days: [6] },
      ]),
    );
    const off = (key: string, col: number) =>
      cell(key, col).hasAttribute('data-off');

    expect(off('2026-03-11T09:00', 2)).toBe(false);
    expect(off('2026-03-11T13:00', 2)).toBe(true);
    expect(off('2026-03-11T13:30', 2)).toBe(true);
    expect(off('2026-03-11T14:00', 2)).toBe(false);
    expect(off('2026-03-11T18:00', 2)).toBe(true);
    // Saturday: only the two morning hours. Sunday: nothing.
    expect(off('2026-03-14T10:30', 5)).toBe(false);
    expect(off('2026-03-14T14:00', 5)).toBe(true);
    expect(off('2026-03-15T10:30', 6)).toBe(true);
  });

  it('still takes workingHours when businessHours is not set', async () => {
    const fixture = TestBed.createComponent(AndesEventCalendar);
    fixture.componentRef.setInput('workingHours', {
      from: '09:00',
      to: '12:00',
    });
    fixture.componentRef.setInput('view', 'week');
    fixture.componentRef.setInput('date', new Date(2026, 2, 11));
    fixture.componentRef.setInput('today', TODAY);
    fixture.detectChanges();
    const slot = (key: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `[data-cell][data-start="${key}"]`,
      ) as HTMLElement;

    expect(slot('2026-03-11T08:00').hasAttribute('data-off')).toBe(true);
    expect(slot('2026-03-11T10:00').hasAttribute('data-off')).toBe(false);
  });
});

describe('AndesEventCalendar background events', () => {
  const closed: AndesCalendarEvent = {
    id: 'closed',
    title: 'Closed',
    start: at(11, 12),
    end: at(11, 14),
    display: 'background',
    color: 'red',
  };

  it('draws a band under the events in the time grid, and lists it nowhere', async () => {
    const { qa } = await setup((h) => h.events.set([design, closed]));
    const bands = qa('.andes-event-calendar__band');

    expect(bands).toHaveLength(1);
    expect(must(bands[0]).textContent).toContain('Closed');
    expect(must(bands[0]).closest('[aria-hidden="true"]')).not.toBeNull();
    // 12:00 to 14:00 of 24 hours.
    expect(must(bands[0]).style.insetBlockStart).toBe('50%');
    expect(must(bands[0]).style.blockSize.startsWith('8.33')).toBe(true);
    expect(qa('[data-event]')).toHaveLength(1);
  });

  it('shades what is around an inverse background event', async () => {
    const { qa } = await setup((h) =>
      h.events.set([
        {
          id: 'open',
          title: 'Open',
          start: at(11, 9),
          end: at(11, 17),
          display: 'inverse-background',
        },
      ]),
    );
    const bands = qa('.andes-event-calendar__band');
    const wednesday = bands.filter((band) => band.hasAttribute('data-inverse'));

    // Before and after on the day of the event, the whole day on the six others.
    expect(wednesday.length).toBe(2 + 6);
  });

  it('keeps a band of a resource to its own columns', async () => {
    const { qa } = await setup((h) => {
      h.resources.set([
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ]);
      h.view.set('day');
      h.events.set([{ ...closed, resourceId: 'b' }]);
    });

    expect(qa('.andes-event-calendar__band')).toHaveLength(1);
    expect(
      must(qa('.andes-event-calendar__band')[0])
        .closest('.andes-event-calendar__column-events')
        ?.getAttribute('style'),
    ).toContain('grid-column: 3');
  });

  it('tints the day in the month, and the days of the year', async () => {
    const holiday: AndesCalendarEvent = {
      id: 'h',
      title: 'Holiday',
      start: at(20),
      allDay: true,
      display: 'background',
    };
    const { qa, fixture, host } = await setup((h) => {
      h.view.set('month');
      h.events.set([holiday]);
    });
    expect(qa('.andes-event-calendar__band--day')).toHaveLength(1);
    expect(
      must(qa('.andes-event-calendar__band--day')[0]).getAttribute('title'),
    ).toBe('Holiday');

    host.view.set('year');
    await settle(fixture);
    expect(qa('.andes-event-calendar__mini-day[data-closed]')).toHaveLength(1);
  });

  it('is under the events: the band does not take the pointer or the stacking', () => {
    const css = readCss();

    expect(css).toMatch(
      /\.andes-event-calendar__bands \{[^}]*pointer-events: none/,
    );
    expect(css).toMatch(/\.andes-event-calendar__bands \{[^}]*z-index: 0/);
  });
});

describe('AndesEventCalendar external events', () => {
  it('shows where a dragged element would land, and drops it there', async () => {
    const { fixture, host, cell, qa } = await setup((h) =>
      h.droppable.set(true),
    );
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;

    expect(chip.getAttribute('draggable')).toBe('true');
    drag(chip, 'dragstart');
    const over1 = drag(cell('2026-03-12T09:00', 3), 'dragover');
    expect(over1.defaultPrevented).toBe(true);
    // 90 minutes: three half-hour slots are marked.
    expect(qa('[data-drop="ok"]')).toHaveLength(3);

    drag(cell('2026-03-12T09:00', 3), 'drop');
    await settle(fixture);

    expect(qa('[data-drop]')).toHaveLength(0);
    expect(host.drops).toHaveLength(1);
    expect(host.receives).toHaveLength(1);
    expect(must(host.receives[0]).start).toEqual(at(12, 9));
    expect(must(host.receives[0]).end).toEqual(at(12, 10, 30));
    expect(must(host.receives[0]).source).toBe('pointer');
    expect(must(host.receives[0]).resourceId).toBeNull();
    expect(must(host.receives[0]).event).toMatchObject({
      title: 'Review',
      color: 'teal',
      allDay: false,
    });
    expect(must(host.receives[0]).event.id).toBeTruthy();
    // The calendar never stores it.
    expect(qa('[data-event]')).toHaveLength(0);
  });

  it('does nothing unless it is droppable', async () => {
    const { fixture, host, cell, qa } = await setup();
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;
    drag(chip, 'dragstart');
    const event = drag(cell('2026-03-12T09:00', 3), 'dragover');
    drag(cell('2026-03-12T09:00', 3), 'drop');

    expect(event.defaultPrevented).toBe(false);
    expect(qa('[data-drop]')).toHaveLength(0);
    expect(host.receives).toHaveLength(0);
  });

  it('refuses a place the rules refuse, and marks it', async () => {
    const { fixture, host, cell, qa } = await setup((h) => {
      h.droppable.set(true);
      h.eventAllow.set(
        (info) => info.kind === 'drop' && info.start.getHours() >= 9,
      );
    });
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;
    drag(chip, 'dragstart');
    const event = drag(cell('2026-03-12T07:00', 3), 'dragover');

    expect(event.defaultPrevented).toBe(false);
    expect(qa('[data-drop="forbidden"]')).toHaveLength(1);
    drag(cell('2026-03-12T07:00', 3), 'drop');
    expect(host.receives).toHaveLength(0);
  });

  it('lands in the resource of the column', async () => {
    const { fixture, host, cell } = await setup((h) => {
      h.droppable.set(true);
      h.view.set('day');
      h.resources.set([
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ]);
    });
    drag(
      (fixture.nativeElement as HTMLElement).querySelector(
        '[data-test="chip"]',
      ) as HTMLElement,
      'dragstart',
    );
    drag(cell('2026-03-11T09:00', 1), 'dragover');
    drag(cell('2026-03-11T09:00', 1), 'drop');

    expect(must(host.receives[0]).resourceId).toBe('b');
    expect(must(host.receives[0]).event.resourceId).toBe('b');
  });

  it('makes an all-day event in the month, or at nine for a timed one', async () => {
    const { fixture, host, qa } = await setup((h) => {
      h.droppable.set(true);
      h.view.set('month');
    });
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;
    const day = qa('[data-cell][data-start="2026-03-18"]')[0];

    drag(chip, 'dragstart');
    drag(must(day), 'dragover');
    drag(must(day), 'drop');
    expect(must(host.receives[0]).allDay).toBe(false);
    expect(must(host.receives[0]).start).toEqual(at(18, 9));

    host.chip.set({ title: 'Trip', allDay: true });
    await settle(fixture);
    drag(chip, 'dragstart');
    drag(must(day), 'dragover');
    drag(must(day), 'drop');
    expect(must(host.receives[1]).allDay).toBe(true);
    expect(must(host.receives[1]).start).toEqual(at(18));
    expect(must(host.receives[1]).end).toEqual(at(19));
  });

  it('is put down with the keyboard: pick up, move to a slot, Enter', async () => {
    const { fixture, host, cell, calendar } = await setup((h) =>
      h.droppable.set(true),
    );
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;

    press(chip, 'Enter');
    await settle(fixture);
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(calendar.hasAttribute('data-drop-armed')).toBe(true);
    expect(calendar.querySelector('[role="status"]')?.textContent).toContain(
      'picked up',
    );

    press(cell('2026-03-13T11:00', 4), 'Enter');
    await settle(fixture);

    expect(host.receives).toHaveLength(1);
    expect(must(host.receives[0]).source).toBe('keyboard');
    expect(must(host.receives[0]).start).toEqual(at(13, 11));
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    expect(calendar.hasAttribute('data-drop-armed')).toBe(false);
  });

  it('puts it down again with Escape', async () => {
    const { fixture, host, cell } = await setup((h) => h.droppable.set(true));
    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-test="chip"]',
    ) as HTMLElement;

    press(chip, 'Enter');
    press(cell('2026-03-13T11:00', 4), 'Escape');
    await settle(fixture);
    press(cell('2026-03-13T11:00', 4), 'Enter');
    await settle(fixture);

    expect(host.receives).toHaveLength(0);
    expect(chip.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('AndesEventCalendar time zone', () => {
  // 15:00 UTC is 10:00 in Lima (UTC-5, no daylight saving).
  const utc: AndesCalendarEvent = {
    id: 'utc',
    title: 'Standup',
    start: new Date(Date.UTC(2026, 2, 11, 15, 0)),
    end: new Date(Date.UTC(2026, 2, 11, 16, 0)),
  };

  it('draws events on the wall of the zone', async () => {
    const { qa } = await setup((h) => {
      h.timeZone.set('America/Lima');
      h.events.set([utc]);
    });

    expect(plain(nameOf(qa('[data-event]')[0]))).toContain(
      '10:00 AM - 11:00 AM',
    );
  });

  it('gives events and instants back as they were: click, move and selection', async () => {
    const { fixture, host, eventEl, cell } = await setup((h) => {
      h.timeZone.set('America/Lima');
      h.events.set([utc]);
    });

    eventEl('Standup').click();
    await settle(fixture);
    expect(host.clicks[0]).toEqual(utc.start);

    down(eventEl('Standup'));
    over(cell('2026-03-11T12:00', 2));
    up(document.body);
    await settle(fixture);
    // 12:00 in Lima is 17:00 UTC.
    expect(must(host.changes[0]).start).toEqual(
      new Date(Date.UTC(2026, 2, 11, 17, 0)),
    );
    expect(must(host.changes[0]).end).toEqual(
      new Date(Date.UTC(2026, 2, 11, 18, 0)),
    );
    expect(must(host.changes[0]).event.id).toBe('utc');

    down(cell('2026-03-12T09:00', 3));
    over(cell('2026-03-12T09:30', 3));
    up(document.body);
    await settle(fixture);
    expect(must(host.selects[0]).start).toEqual(
      new Date(Date.UTC(2026, 2, 12, 14, 0)),
    );
  });

  it('leaves all-day events on their day, and reports the range as instants', async () => {
    const { host, qa } = await setup((h) => {
      h.timeZone.set('Asia/Tokyo');
      h.events.set([
        { id: 'trip', title: 'Trip', start: '2026-03-12', allDay: true },
      ]);
    });

    expect(qa('[data-event]')).toHaveLength(1);
    // Midnight of the first day on the wall of Tokyo (UTC+9).
    expect(must(host.dates[0]).start).toEqual(
      new Date(Date.UTC(2026, 2, 8, 15, 0)),
    );
    expect(must(host.dates[0]).timeZone).toBe('Asia/Tokyo');
  });

  it('follows a daylight-saving change in the zone', async () => {
    // New York moved to summer time on 8 March 2026: the same UTC hour is an hour later on the wall.
    const { qa } = await setup((h) => {
      h.timeZone.set('America/New_York');
      h.date.set(new Date(2026, 2, 9));
      h.events.set([
        {
          id: 'before',
          title: 'Before',
          start: new Date(Date.UTC(2026, 2, 7, 15, 0)),
          end: new Date(Date.UTC(2026, 2, 7, 16, 0)),
        },
        {
          id: 'after',
          title: 'After',
          start: new Date(Date.UTC(2026, 2, 9, 15, 0)),
          end: new Date(Date.UTC(2026, 2, 9, 16, 0)),
        },
      ]);
      h.view.set('week');
    });

    const labels = qa('[data-event]').map((e) => plain(nameOf(e)));
    expect(labels.find((l) => l.includes('After'))).toContain('11:00 AM');
  });

  it('uses the local zone for local, unknown names and nothing', async () => {
    for (const zone of ['local', 'Mars/Olympus', undefined]) {
      const { qa } = await setup((h) => {
        h.timeZone.set(zone);
        h.events.set([design]);
      });

      expect(plain(nameOf(qa('[data-event]')[0]))).toContain('10:00 AM');
    }
  });
});

describe('AndesEventCalendar print', () => {
  it('opens the cells and leaves the controls out when the page is printed', async () => {
    const many = Array.from({ length: 6 }, (_, i) => ({
      id: `e${i}`,
      title: `Event ${i}`,
      start: at(11, 8 + i),
      end: at(11, 9 + i),
    }));
    const { fixture, calendar, qa } = await setup((h) => {
      h.view.set('month');
      h.events.set(many);
    });
    expect(qa('.andes-event-calendar__more').length).toBe(1);

    window.dispatchEvent(new Event('beforeprint'));
    await settle(fixture);
    expect(calendar.hasAttribute('data-printing')).toBe(true);
    expect(qa('.andes-event-calendar__more')).toHaveLength(0);
    expect(qa('[data-event]')).toHaveLength(6);

    window.dispatchEvent(new Event('afterprint'));
    await settle(fixture);
    expect(calendar.hasAttribute('data-printing')).toBe(false);
    expect(qa('.andes-event-calendar__more').length).toBe(1);
  });

  it('has a print stylesheet that hides the controls and keeps the colors', () => {
    const css = readCss();
    const print = css.slice(css.indexOf('@media print'));

    expect(print).toContain('print-color-adjust: exact');
    expect(print).toContain('.andes-event-calendar__nav');
    expect(print).toContain('.andes-event-calendar__views');
    expect(print).toContain('break-inside: avoid');
    expect(print).toContain('overflow: visible');
  });
});

function readCss(): string {
  return asValues(
    readFileSync(
      'packages/ui/src/lib/event-calendar/event-calendar-data.css',
      'utf8',
    ),
  );
}

/** Intl writes thin and no-break spaces; the specs compare plain ones. */
function plain(text: string | null | undefined): string {
  return (text ?? '').replace(/[\u202f\u2009\u00a0]/g, ' ');
}
