import { readFileSync } from 'node:fs';

import { Component, signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import type { AndesRecurrenceExpander } from '../recurrence-picker';
import { AndesButton } from '../button';
import { AndesSegmented } from '../segmented';
import { AndesEventCalendar } from './event-calendar';
import { AndesEventCalendarEditor } from './event-calendar-editor';
import type {
  AndesCalendarEvent,
  AndesCalendarResource,
  AndesEventCalendarView,
} from './event-calendar-model';
import type {
  AndesEventCalendarChange,
  AndesEventCalendarClick,
  AndesEventCalendarCreate,
  AndesEventCalendarDelete,
  AndesEventCalendarLabels,
  AndesEventCalendarMore,
  AndesEventCalendarRange,
  AndesEventCalendarSlotSelect,
  AndesEventCalendarWorkingHours,
  AndesEventCalendarYearLayout,
} from './event-calendar-types';
import { nameOf } from '../../testing/accessible-text';
import { must } from '../../testing/must';
import { plain as asValues } from '../../testing/resolve-literals';

const dataCss = readFileSync(
  'packages/ui/src/lib/event-calendar/event-calendar-data.css',
  'utf8',
);
const css = asValues(
  readFileSync('packages/ui/src/lib/event-calendar/event-calendar.css', 'utf8'),
);

// Wednesday 11 March 2026, 10:20.
const TODAY = new Date(2026, 2, 11, 10, 20);
const at = (d: number, h = 0, m = 0, month = 3) =>
  new Date(2026, month - 1, d, h, m);

const ROOMS: AndesCalendarResource[] = [
  { id: 'a', label: 'Studio A', color: 'teal' },
  { id: 'b', label: 'Studio B', color: 'indigo' },
];

function sample(): AndesCalendarEvent[] {
  return [
    {
      id: 'review',
      title: 'Design review',
      start: at(11, 10),
      end: at(11, 11, 30),
      color: 'purple',
      resourceId: 'a',
    },
    {
      id: 'sync',
      title: 'Sprint planning',
      start: at(11, 10, 30),
      end: at(11, 12),
      resourceId: 'b',
    },
    {
      id: 'trip',
      title: 'Product launch',
      start: at(16),
      end: at(19),
      allDay: true,
      color: 'red',
    },
    {
      id: 'night',
      title: 'Maintenance',
      start: at(18, 22),
      end: at(19, 2),
      color: 'volcano',
    },
    {
      id: 'lunch',
      title: 'Lunch',
      start: at(12, 13),
      end: at(12, 14),
      disabled: true,
    },
  ];
}

@Component({
  imports: [AndesEventCalendar],
  template: `
    <ng-template
      #eventTpl
      let-event
      let-time="time"
      let-view="view"
      let-compact="compact"
      let-narrow="narrow"
      let-height="height"
      ><b
        data-test="own"
        [attr.data-compact]="compact"
        [attr.data-narrow]="narrow"
        [attr.data-height]="height"
        >{{ event.title }}|{{ time }}|{{ view }}</b
      ></ng-template
    >
    <ng-template #dayTpl let-date let-events="events"
      ><i data-test="day"
        >{{ date.getDate() }}:{{ events.length }}</i
      ></ng-template
    >
    <ng-template
      #toolbarTpl
      let-title
      let-next="next"
      let-previous="previous"
      let-today="today"
      let-setView="setView"
      ><b data-test="tb-title">{{ title }}</b
      ><button type="button" data-test="tb-next" (click)="next()">n</button
      ><button type="button" data-test="tb-prev" (click)="previous()">p</button
      ><button type="button" data-test="tb-today" (click)="today()">t</button
      ><button type="button" data-test="tb-week" (click)="setView('week')">
        w
      </button></ng-template
    >
    <ng-template #detailTpl let-event let-close="close"
      ><u data-test="detail-own">{{ event.title }}</u
      ><button type="button" data-test="detail-close" (click)="close()">
        x
      </button></ng-template
    >
    <andes-event-calendar
      [events]="events()"
      [resources]="resources()"
      [(view)]="view"
      [(date)]="date"
      [views]="views()"
      [showToolbar]="showToolbar()"
      [today]="today()"
      [locale]="locale()"
      [weekStart]="weekStart()"
      [weekend]="weekend()"
      [holidays]="holidays()"
      [workingHours]="workingHours()"
      [hourRange]="hourRange()"
      [slotMinutes]="slotMinutes()"
      [maxEventsPerDay]="maxEventsPerDay()"
      [editable]="editable()"
      [editor]="editor()"
      [createMode]="createMode()"
      [detail]="detail()"
      [dayCount]="dayCount()"
      [showAddEvent]="showAddEvent()"
      [showWeekNumbers]="showWeekNumbers()"
      [moreLink]="moreLink()"
      [yearLayout]="yearLayout()"
      [recurrenceExpander]="expander()"
      [eventTemplate]="useEventTemplate() ? eventTpl : null"
      [dayTemplate]="useDayTemplate() ? dayTpl : null"
      [toolbarTemplate]="useToolbarTemplate() ? toolbarTpl : null"
      [detailTemplate]="useDetailTemplate() ? detailTpl : null"
      [labels]="labels()"
      [aria-label]="ariaLabel()"
      [aria-labelledby]="ariaLabelledby()"
      (eventClick)="clicks.push($event)"
      (slotSelect)="selects.push($event)"
      (eventChange)="changes.push($event)"
      (eventCreate)="creates.push($event)"
      (eventDelete)="deletes.push($event)"
      (moreClick)="mores.push($event)"
      (visibleRangeChange)="ranges.push($event)"
    />
  `,
})
class Host {
  readonly eventTpl = viewChild<TemplateRef<unknown>>('eventTpl');
  readonly events = signal<AndesCalendarEvent[]>(sample());
  readonly resources = signal<AndesCalendarResource[]>([]);
  readonly view = signal<AndesEventCalendarView>('month');
  readonly date = signal<Date | null>(new Date(2026, 2, 11));
  readonly views = signal<readonly AndesEventCalendarView[]>([
    'month',
    'week',
    'day',
    'agenda',
    'year',
  ]);
  readonly showToolbar = signal(true);
  readonly today = signal<Date | null>(TODAY);
  readonly locale = signal<string | undefined>('en-US');
  readonly weekStart = signal<number | undefined>(1);
  readonly weekend = signal<readonly number[] | undefined>(undefined);
  readonly holidays = signal<
    readonly (Date | string)[] | ((d: Date) => boolean)
  >([]);
  readonly workingHours = signal<AndesEventCalendarWorkingHours | null>(null);
  readonly hourRange = signal<readonly [number, number]>([0, 24]);
  readonly slotMinutes = signal(30);
  readonly maxEventsPerDay = signal(3);
  readonly editable = signal(false);
  readonly editor = signal<'dialog' | 'none'>('dialog');
  readonly createMode = signal<'draft' | 'dialog'>('dialog');
  readonly detail = signal<'popover' | 'none'>('popover');
  readonly showAddEvent = signal(true);
  readonly dayCount = signal(2);
  readonly showWeekNumbers = signal(true);
  readonly moreLink = signal<'popover' | 'day'>('popover');
  readonly yearLayout = signal<AndesEventCalendarYearLayout>('grid');
  readonly expander = signal<AndesRecurrenceExpander | null>(null);
  readonly useEventTemplate = signal(false);
  readonly useDayTemplate = signal(false);
  readonly useToolbarTemplate = signal(false);
  readonly useDetailTemplate = signal(false);
  readonly labels = signal<Partial<AndesEventCalendarLabels>>({});
  readonly ariaLabel = signal<string | undefined>(undefined);
  readonly ariaLabelledby = signal<string | undefined>(undefined);

  readonly clicks: AndesEventCalendarClick[] = [];
  readonly selects: AndesEventCalendarSlotSelect[] = [];
  readonly changes: AndesEventCalendarChange[] = [];
  readonly creates: AndesEventCalendarCreate[] = [];
  readonly deletes: AndesEventCalendarDelete[] = [];
  readonly mores: AndesEventCalendarMore[] = [];
  readonly ranges: AndesEventCalendarRange[] = [];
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
  const host = fixture.componentInstance;
  const root = fixture.nativeElement as HTMLElement;
  const calendar = root.querySelector('andes-event-calendar') as HTMLElement;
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
  return { fixture, host, root, calendar, q, qa, cell, eventEl, instance };
}

const down = (element: Element, init: MouseEventInit = {}) =>
  element.dispatchEvent(
    new MouseEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      ...init,
    }),
  );
/** The pointer comes over `element`, far enough from where it went down (at 0, 0) for a drag to begin. */
const over = (element: Element, init: MouseEventInit = {}) =>
  element.dispatchEvent(
    new MouseEvent('pointerover', {
      bubbles: true,
      clientX: 40,
      clientY: 40,
      ...init,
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
/** Intl writes thin and no-break spaces; the specs compare plain ones. */
const plain = (text: string | null | undefined) =>
  (text ?? '').replace(/[\u202f\u2009\u00a0]/g, ' ');
const keyOf = (value: Date | null) => keyOfDate(value as Date);
const keyOfDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

describe('AndesEventCalendar structure', () => {
  it('draws the month as a grid of weeks with the day names as column headers', async () => {
    const { q, qa, calendar } = await setup();
    const grid = q('[role="grid"]') as HTMLElement;

    expect(calendar.getAttribute('data-slot')).toBe('event-calendar');
    expect(calendar.getAttribute('data-view')).toBe('month');
    expect(grid.getAttribute('aria-label')).toBe('March 2026, month view');
    expect(
      qa('[role="columnheader"]').map((h) =>
        nameOf(h.querySelector('.andes-event-calendar__sr')),
      ),
    ).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ]);
    // Monday 23 February to Sunday 5 April: six weeks of seven days.
    expect(qa('[role="row"]')).toHaveLength(7);
    expect(qa('[role="gridcell"]')).toHaveLength(42);
    expect(grid.getAttribute('aria-rowcount')).toBe('7');
    expect(grid.getAttribute('aria-colcount')).toBe('7');
  });

  it('marks today, the days outside the month, and the weekend', async () => {
    const { cell } = await setup();

    expect(cell('2026-03-11').getAttribute('aria-current')).toBe('date');
    expect(cell('2026-03-11').hasAttribute('data-today')).toBe(true);
    expect(cell('2026-03-12').hasAttribute('data-today')).toBe(false);
    expect(cell('2026-02-27').hasAttribute('data-outside')).toBe(true);
    expect(cell('2026-03-14').hasAttribute('data-weekend')).toBe(true);
    expect(cell('2026-03-13').hasAttribute('data-weekend')).toBe(false);
  });

  it('names each day with its date and the number of events', async () => {
    const { cell } = await setup();

    expect(nameOf(cell('2026-03-11').firstElementChild)).toBe(
      'Wednesday, March 11, 2026, 2 events',
    );
    expect(nameOf(cell('2026-03-10').firstElementChild)).toBe(
      'Tuesday, March 10, 2026',
    );
    expect(nameOf(cell('2026-03-16').firstElementChild)).toContain('1 event');
  });

  it('has one tab stop: the day the keyboard is on', async () => {
    const { qa, cell } = await setup();

    expect(qa('[data-cell][tabindex="0"]')).toHaveLength(1);
    expect(cell('2026-03-11').getAttribute('tabindex')).toBe('0');
  });

  it('draws the week with hours: a column per day, an all-day row and a row per half hour', async () => {
    const { q, qa } = await setup((h) => h.view.set('week'));

    expect(plain(q('[role="grid"]')?.getAttribute('aria-label'))).toBe(
      'March 9 – 15, 2026, week view',
    );
    expect(qa('.andes-event-calendar__column-head')).toHaveLength(7);
    expect(qa('.andes-event-calendar__slot-row')).toHaveLength(48);
    expect(qa('.andes-event-calendar__slot')).toHaveLength(48 * 7);
    expect(q('.andes-event-calendar__allday')).not.toBeNull();
    expect(
      qa('.andes-event-calendar__hour > span:not(.andes-event-calendar__sr)')
        .slice(0, 3)
        .map((s) => s.textContent),
    ).toEqual(['1 AM', '2 AM', '3 AM']);
    expect(qa('[data-cell][tabindex="0"]')).toHaveLength(1);
  });

  it('draws the day as one column', async () => {
    const { q, qa } = await setup((h) => h.view.set('day'));

    expect(qa('.andes-event-calendar__column-head')).toHaveLength(1);
    expect(q('[role="grid"]')?.getAttribute('aria-label')).toBe(
      'Wednesday, March 11, 2026, day view',
    );
  });

  it('draws the list day by day, only the days that have events', async () => {
    const { q, qa } = await setup((h) => h.view.set('agenda'));

    expect(q('.andes-event-calendar__agenda')?.getAttribute('role')).toBe(
      'region',
    );
    expect(
      qa('.andes-event-calendar__agenda-heading').map((h) =>
        h.textContent?.trim(),
      ),
    ).toEqual([
      'Wednesday, March 11',
      'Thursday, March 12',
      'Monday, March 16',
      'Tuesday, March 17',
      'Wednesday, March 18',
      'Thursday, March 19',
    ]);
  });

  it('says there are no events in an empty list', async () => {
    const { q } = await setup((h) => {
      h.view.set('agenda');
      h.events.set([]);
    });

    expect(q('.andes-event-calendar__empty')?.textContent?.trim()).toBe(
      'No events',
    );
  });

  it('draws the year as twelve small month grids, marking the days with events', async () => {
    const { qa, cell } = await setup((h) => h.view.set('year'));

    expect(qa('.andes-event-calendar__mini')).toHaveLength(12);
    expect(
      must(qa('.andes-event-calendar__mini [role="grid"]')[2]).getAttribute(
        'aria-label',
      ),
    ).toBe('March');
    expect(cell('2026-03-11').getAttribute('data-events')).toBe('2');
    expect(cell('2026-03-12').getAttribute('data-events')).toBe('1');
    expect(cell('2026-03-13').hasAttribute('data-events')).toBe(false);
    expect(qa('[data-cell][tabindex="0"]')).toHaveLength(1);
  });

  it('names the grid with ariaLabel, or by reference with ariaLabelledby', async () => {
    const named = await setup((h) => h.ariaLabel.set('Studio calendar'));
    const by = await setup((h) => h.ariaLabelledby.set('some-heading'));

    expect(named.q('[role="grid"]')?.getAttribute('aria-label')).toBe(
      'Studio calendar',
    );
    expect(by.q('[role="grid"]')?.getAttribute('aria-labelledby')).toBe(
      'some-heading',
    );
  });

  it('keeps native controls out of the events: they are named buttons', async () => {
    const { qa } = await setup();

    for (const element of qa('[data-event]')) {
      expect(element.getAttribute('role')).toBe('button');
      expect(nameOf(element)).toBeTruthy();
      expect(element.getAttribute('tabindex')).toBe('0');
    }
  });
});

describe('AndesEventCalendar toolbar and navigation', () => {
  const title = (root: HTMLElement) =>
    plain(
      root.querySelector('.andes-event-calendar__heading')?.textContent?.trim(),
    );

  it('titles each view', async () => {
    const { host, fixture, calendar } = await setup();
    const expected: Record<AndesEventCalendarView, string> = {
      month: 'March 2026',
      week: 'March 9 – 15, 2026',
      day: 'Wednesday, March 11, 2026',
      days: 'March 11 – 12, 2026',
      agenda: 'March 2026',
      year: '2026',
    };

    for (const [view, text] of Object.entries(expected)) {
      host.view.set(view as AndesEventCalendarView);
      await settle(fixture);

      expect(title(calendar)).toBe(text);
    }
  });

  it('steps by the period of the view', async () => {
    const { host, fixture, instance } = await setup();
    const next = async (view: AndesEventCalendarView) => {
      host.view.set(view);
      host.date.set(new Date(2026, 2, 11));
      await settle(fixture);
      instance.next();
      await settle(fixture);
      return keyOf(host.date());
    };

    expect(await next('month')).toBe('2026-04-11');
    expect(await next('week')).toBe('2026-03-18');
    expect(await next('day')).toBe('2026-03-12');
    expect(await next('days')).toBe('2026-03-13');
    expect(await next('agenda')).toBe('2026-04-11');
    expect(await next('year')).toBe('2027-03-11');

    host.view.set('month');
    host.date.set(new Date(2026, 2, 11));
    await settle(fixture);
    instance.previous();
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-02-11');
  });

  it('goes back to today', async () => {
    const { host, fixture, instance } = await setup();
    host.date.set(new Date(2027, 5, 1));
    await settle(fixture);

    instance.goToday();
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-03-11');
  });

  it('moves with the toolbar buttons, named for the view', async () => {
    const { host, fixture, calendar } = await setup();
    const buttons = Array.from(
      calendar.querySelectorAll('andes-button button'),
    ) as HTMLButtonElement[];

    expect(
      buttons.map((b) => b.getAttribute('aria-label') ?? b.textContent?.trim()),
    ).toEqual(['Today', 'Previous month', 'Next month']);

    must(buttons[2]).click();
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-04-11');
    expect(title(calendar)).toBe('April 2026');

    must(buttons[1]).click();
    await settle(fixture);
    must(buttons[1]).click();
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-02-11');

    must(buttons[0]).click();
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-03-11');
  });

  it('switches the view with the view switch', async () => {
    const { host, fixture, calendar } = await setup();
    const segmented = fixture.debugElement.query(By.directive(AndesSegmented))
      .componentInstance as AndesSegmented<string>;

    expect(
      segmented.options().map((option) => (option as { label: string }).label),
    ).toEqual(['Month', 'Week', 'Day', 'List', 'Year']);

    segmented.value.set('week');
    await settle(fixture);

    expect(host.view()).toBe('week');
    expect(calendar.getAttribute('data-view')).toBe('week');
  });

  it('offers only the views it is given, and no switch for one', async () => {
    const some = await setup((h) => h.views.set(['month', 'agenda']));
    const one = await setup((h) => h.views.set(['month']));
    const segmented = some.fixture.debugElement.query(
      By.directive(AndesSegmented),
    ).componentInstance as AndesSegmented<string>;

    expect(segmented.options()).toHaveLength(2);
    expect(one.q('andes-segmented')).toBeNull();
  });

  it('leaves the toolbar out on request', async () => {
    const { q } = await setup((h) => h.showToolbar.set(false));

    expect(q('.andes-event-calendar__toolbar')).toBeNull();
    expect(q('[role="grid"]')).not.toBeNull();
  });

  it('shows the period of today while date is null', async () => {
    const { calendar } = await setup((h) => h.date.set(null));

    expect(title(calendar)).toBe('March 2026');
  });

  it('is two-way on date: the grid follows the field', async () => {
    const { host, fixture, calendar } = await setup();

    host.date.set(new Date(2026, 6, 4));
    await settle(fixture);

    expect(title(calendar)).toBe('July 2026');
  });

  it('reports the days it shows, for loading events lazily', async () => {
    const { host, fixture, ranges, instance } = await setup().then((s) => ({
      ...s,
      ranges: null as never,
    }));
    void ranges;
    host.ranges.length = 0;

    instance.next();
    await settle(fixture);

    const last = host.ranges.at(-1);
    expect(last?.view).toBe('month');
    expect(keyOf(last?.start as Date)).toBe('2026-03-30');
    expect(keyOf(last?.end as Date)).toBe('2026-05-04');
  });

  it('draws its words from labels', async () => {
    const { calendar } = await setup((h) =>
      h.labels.set({
        today: 'Hoy',
        moreEvents: (n) => `${n} más`,
        views: {
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          agenda: 'Lista',
          year: 'Año',
        },
      }),
    );

    expect(calendar.textContent).toContain('Hoy');
    expect(calendar.textContent).toContain('Semana');
  });

  it('is replaced whole by toolbarTemplate, which gets the controls', async () => {
    const { host, fixture, q } = await setup((h) =>
      h.useToolbarTemplate.set(true),
    );

    expect(q('.andes-event-calendar__toolbar')).toBeNull();
    expect(q('[data-test="tb-title"]')?.textContent).toBe('March 2026');

    (q('[data-test="tb-next"]') as HTMLElement).click();
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-04-11');

    (q('[data-test="tb-prev"]') as HTMLElement).click();
    (q('[data-test="tb-prev"]') as HTMLElement).click();
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-02-11');

    (q('[data-test="tb-today"]') as HTMLElement).click();
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-03-11');

    (q('[data-test="tb-week"]') as HTMLElement).click();
    await settle(fixture);
    expect(host.view()).toBe('week');
  });
});

describe('AndesEventCalendar month events', () => {
  it('draws a one-line event, with its time', async () => {
    const { eventEl } = await setup();
    const line = eventEl('Design review');

    expect(line.getAttribute('data-kind')).toBe('line');
    expect(line.textContent).toContain('10:00 AM');
    expect(line.textContent).toContain('Design review');
  });

  it('draws an all-day event as a bar over its days, once, from the first day', async () => {
    const { q, cell } = await setup();
    const bar = cell('2026-03-16').querySelector('[data-event]') as HTMLElement;

    expect(bar.textContent).toContain('Product launch');
    expect(bar.getAttribute('data-kind')).toBe('bar');
    expect(bar.style.getPropertyValue('--span')).toBe('3');
    expect(q('[data-event^="trip"]')).toBe(bar);
    expect(cell('2026-03-17').querySelector('[data-event^="trip"]')).toBeNull();
  });

  it('draws a timed event that crosses midnight as a bar over both days', async () => {
    const { cell } = await setup();
    const bar = cell('2026-03-18').querySelector(
      '[data-event^="night"]',
    ) as HTMLElement;

    expect(bar.getAttribute('data-kind')).toBe('bar');
    expect(bar.style.getPropertyValue('--span')).toBe('2');
  });

  it('cuts a bar at the end of the row and says it goes on', async () => {
    const { cell, host, fixture } = await setup();
    host.events.set([
      { id: 'long', title: 'Long', start: at(13), end: at(18), allDay: true },
    ]);
    await settle(fixture);

    const first = cell('2026-03-13').querySelector(
      '[data-event]',
    ) as HTMLElement;
    const second = cell('2026-03-16').querySelector(
      '[data-event]',
    ) as HTMLElement;

    expect(first.style.getPropertyValue('--span')).toBe('3');
    expect(first.hasAttribute('data-continues-after')).toBe(true);
    expect(second.style.getPropertyValue('--span')).toBe('2');
    expect(second.hasAttribute('data-continues-before')).toBe(true);
  });

  it('shows "+N more" past maxEventsPerDay, and opens that day with moreLink="day"', async () => {
    const { host, fixture, cell, calendar } = await setup((h) => {
      h.moreLink.set('day');
      h.events.set(
        Array.from({ length: 6 }, (_, index) => ({
          id: `e${index}`,
          title: `Event ${index}`,
          start: at(11, 8 + index),
          end: at(11, 9 + index),
        })),
      );
      h.maxEventsPerDay.set(2);
    });
    const more = cell('2026-03-11').querySelector('[data-more]') as HTMLElement;

    expect(cell('2026-03-11').querySelectorAll('[data-event]')).toHaveLength(2);
    expect(more.textContent?.trim()).toBe('+4 more');

    more.click();
    await settle(fixture);

    expect(host.mores).toHaveLength(1);
    expect(keyOf(must(host.mores[0]).date)).toBe('2026-03-11');
    expect(must(host.mores[0]).events).toHaveLength(6);
    expect(host.view()).toBe('day');
    expect(calendar.getAttribute('data-view')).toBe('day');
  });

  it('shows every event when maxEventsPerDay is large', async () => {
    const { cell } = await setup((h) => h.maxEventsPerDay.set(10));

    expect(cell('2026-03-11').querySelector('[data-more]')).toBeNull();
  });

  it('goes to the day when its number is clicked', async () => {
    const { host, fixture, cell } = await setup();

    (cell('2026-03-12').querySelector('[data-goto]') as HTMLElement).click();
    await settle(fixture);

    expect(host.view()).toBe('day');
    expect(keyOf(host.date())).toBe('2026-03-12');
  });

  it('colors an event with a palette hue, a CSS color, or its resource', async () => {
    const { eventEl } = await setup((h) => {
      h.resources.set(ROOMS);
      h.maxEventsPerDay.set(10);
      h.events.set([
        { id: 'p', title: 'Palette', start: at(11, 9), color: 'purple' },
        { id: 'c', title: 'Custom', start: at(11, 10), color: '#123456' },
        { id: 'r', title: 'Resourced', start: at(11, 11), resourceId: 'a' },
        { id: 'n', title: 'Plain', start: at(11, 12) },
      ]);
    });

    expect(eventEl('Palette').style.getPropertyValue('--event-color')).toBe(
      'var(--_andes-palette-purple)',
    );
    expect(eventEl('Custom').style.getPropertyValue('--event-color')).toBe(
      '#123456',
    );
    expect(eventEl('Resourced').style.getPropertyValue('--event-color')).toBe(
      'var(--_andes-palette-teal)',
    );
    expect(eventEl('Plain').style.getPropertyValue('--event-color')).toBe('');
  });

  it('draws the title of an event with none as the untitled label', async () => {
    const { eventEl } = await setup((h) =>
      h.events.set([{ id: 'x', title: '', start: at(11, 9) }]),
    );

    expect(eventEl('(No title)')).toBeTruthy();
  });

  it('expands repeating events in the grid, and marks them', async () => {
    const { qa } = await setup((h) =>
      h.events.set([
        {
          id: 'daily',
          title: 'Standup',
          start: at(2, 9, 30),
          end: at(2, 9, 45),
          recurrence: { freq: 'WEEKLY', byDay: ['MO', 'WE'] },
        },
      ]),
    );
    const found = qa('[data-event^="daily"]');

    // Mondays and Wednesdays from 2 March to the end of the grid (5 April): 10 days.
    expect(found).toHaveLength(10);
    expect(
      must(found[0]).querySelector('.andes-event-calendar__repeat'),
    ).not.toBeNull();
    expect(nameOf(found[0])).toContain('repeats');
  });

  it('expands with the expander it is given', async () => {
    const { qa } = await setup((h) => {
      h.expander.set({ expand: (_rule, start) => [start, at(20, 9)] });
      h.events.set([
        {
          id: 'custom',
          title: 'Custom',
          start: at(3, 9),
          end: at(3, 10),
          recurrence: { freq: 'DAILY' },
        },
      ]);
    });

    expect(qa('[data-event^="custom"]')).toHaveLength(2);
  });

  it('marks a disabled event', async () => {
    const { eventEl } = await setup();

    expect(eventEl('Lunch').hasAttribute('data-disabled')).toBe(true);
    expect(eventEl('Design review').hasAttribute('data-disabled')).toBe(false);
  });

  it('draws the inside of an event with eventTemplate', async () => {
    const { qa } = await setup((h) => h.useEventTemplate.set(true));

    expect(qa('[data-test="own"]').map((e) => e.textContent)).toContain(
      'Design review|10:00 AM - 11:30 AM|month',
    );
    expect(
      qa('[data-event]').every((e) => e.querySelector('[data-test="own"]')),
    ).toBe(true);
  });

  it('draws extra content in a day with dayTemplate', async () => {
    const { cell } = await setup((h) => h.useDayTemplate.set(true));

    expect(
      cell('2026-03-11').querySelector('[data-test="day"]')?.textContent,
    ).toBe('11:2');
  });
});

describe('AndesEventCalendar locale, week start and calendar of days', () => {
  it('starts the week on the day given', async () => {
    const monday = await setup();
    const sunday = await setup((h) => h.weekStart.set(0));

    expect(
      nameOf(monday.qa('[role="columnheader"] .andes-event-calendar__sr')[0]),
    ).toBe('Monday');
    expect(
      nameOf(sunday.qa('[role="columnheader"] .andes-event-calendar__sr')[0]),
    ).toBe('Sunday');
    expect(
      keyOf(
        new Date(
          must(sunday.qa('[data-cell]')[0]).getAttribute('data-start') +
            'T00:00',
        ),
      ),
    ).toBe('2026-03-01');
  });

  it('takes the first day from the locale when weekStart is left out', async () => {
    const us = await setup((h) => {
      h.weekStart.set(undefined);
      h.locale.set('en-US');
    });
    const fr = await setup((h) => {
      h.weekStart.set(undefined);
      h.locale.set('fr-FR');
    });

    expect(
      nameOf(us.qa('[role="columnheader"] .andes-event-calendar__sr')[0]),
    ).toBe('Sunday');
    expect(
      nameOf(fr.qa('[role="columnheader"] .andes-event-calendar__sr')[0]),
    ).toBe('lundi');
  });

  it('names days and months in the locale', async () => {
    const { calendar, cell } = await setup((h) => h.locale.set('es'));

    expect(
      calendar
        .querySelector('.andes-event-calendar__heading')
        ?.textContent?.trim(),
    ).toBe('marzo de 2026');
    expect(nameOf(cell('2026-03-11').firstElementChild)).toContain('miércoles');
  });

  it("paints the weekend it is given, or the locale's", async () => {
    const custom = await setup((h) => h.weekend.set([5, 6]));
    const byLocale = await setup((h) => {
      h.weekend.set(undefined);
      h.locale.set('en-US');
    });

    expect(custom.cell('2026-03-13').hasAttribute('data-weekend')).toBe(true);
    expect(custom.cell('2026-03-15').hasAttribute('data-weekend')).toBe(false);
    expect(byLocale.cell('2026-03-15').hasAttribute('data-weekend')).toBe(true);
    expect(byLocale.cell('2026-03-12').hasAttribute('data-weekend')).toBe(
      false,
    );
  });

  it('paints holidays given as dates, strings or a predicate', async () => {
    const list = await setup((h) => h.holidays.set([at(17), '2026-03-18']));
    const fn = await setup((h) =>
      h.holidays.set((date: Date) => date.getDate() === 19),
    );

    expect(list.cell('2026-03-17').hasAttribute('data-holiday')).toBe(true);
    expect(list.cell('2026-03-18').hasAttribute('data-holiday')).toBe(true);
    expect(list.cell('2026-03-19').hasAttribute('data-holiday')).toBe(false);
    expect(fn.cell('2026-03-19').hasAttribute('data-holiday')).toBe(true);
    expect(fn.cell('2026-03-17').hasAttribute('data-holiday')).toBe(false);
  });

  it('keeps the same first day under a right-to-left document', async () => {
    const { fixture, qa } = await setup();
    (fixture.nativeElement as HTMLElement).setAttribute('dir', 'rtl');
    await settle(fixture);

    expect(
      nameOf(qa('[role="columnheader"] .andes-event-calendar__sr')[0]),
    ).toBe('Monday');
  });
});

describe('AndesEventCalendar week and day', () => {
  it('places a block by its time and puts the ones it overlaps side by side, each over the next by a few pixels', async () => {
    const { eventEl } = await setup((h) => h.view.set('week'));
    const review = eventEl('Design review');
    const sync = eventEl('Sprint planning');

    expect(review.getAttribute('data-kind')).toBe('block');
    // 10:00 of 24 hours.
    expect(review.style.insetBlockStart).toMatch(/41\.6\d*%/);
    // 90 minutes of 24 hours.
    expect(review.style.blockSize).toContain('6.25%');
    expect(review.style.insetInlineStart).toContain('0%');
    expect(review.style.inlineSize).toContain('50%');
    expect(sync.style.insetInlineStart).toContain('50%');
    expect(sync.style.insetInlineStart).toContain('var(--_stack-overlap)');
    expect(sync.style.inlineSize).toContain('50%');
    // No block has a z-index: they keep the order of the DOM and make no stacking context.
    expect(sync.style.zIndex).toBe('');
    expect(review.style.zIndex).toBe('');
    expect(review.hasAttribute('data-overlapped')).toBe(true);
    expect(sync.hasAttribute('data-overlapped')).toBe(false);
  });

  it('wraps the inside of every block in a body that holds its title and time', async () => {
    const { qa } = await setup((h) => h.view.set('week'));
    const blocks = qa('[data-kind="block"]');

    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      const body = block.querySelector('.andes-event-calendar__block-body');
      expect(body).not.toBeNull();
      expect(
        body?.querySelector('.andes-event-calendar__title-text'),
      ).not.toBeNull();
      // The body is the size container and the layer of the text; the block itself is neither.
      expect(getComputedStyle(block).containerType).toBe('normal');
      expect(getComputedStyle(body as Element).containerType).toBe('size');
      expect(
        getComputedStyle(
          block.querySelector('.andes-event-calendar__block-inner') as Element,
        ).overflow,
      ).toBe('hidden');
    }
  });

  it('answers the height of a block: one line under 44px, title over time above', () => {
    const query = css.slice(css.indexOf('@container (max-height: 2.75rem)'));
    const compact = query.slice(0, query.indexOf('\n}\n'));

    expect(compact).toContain('.andes-event-calendar__block-inner');
    expect(compact).toContain('flex-direction: row');
    expect(compact).toContain('white-space: nowrap');
    expect(compact).toContain('text-overflow: ellipsis');
    // Above that height the body stacks the title over the time.
    expect(
      css
        .slice(css.indexOf('.andes-event-calendar__block-inner {'))
        .split('}')[0],
    ).toContain('flex-direction: column');
  });

  it('fills events with opaque colors: nothing shows through a block on top of another', () => {
    const rule = css
      .slice(css.indexOf('\n.andes-event-calendar__event {'))
      .split('}')[0];

    expect(rule).toContain('var(--andes-color-background)');
    expect(css).not.toMatch(/opacity: 0\.(6|92)/);
  });

  it('fixes the repeat icon of a block to its end, and leaves the title room for it', async () => {
    const { qa } = await setup((h) => {
      h.view.set('week');
      h.events.set([
        {
          id: 'r',
          title: 'Team standup',
          start: at(11, 9),
          end: at(11, 10),
          recurrence: { freq: 'DAILY' },
        },
      ]);
    });
    const blocks = qa('[data-kind="block"][data-recurring]');

    expect(blocks.length).toBeGreaterThan(1);
    for (const block of blocks) {
      expect(
        block.querySelector('.andes-event-calendar__repeat'),
      ).not.toBeNull();
    }
  });

  it('draws an all-day event as a bar in the all-day row', async () => {
    const { q } = await setup((h) => {
      h.view.set('week');
      h.date.set(new Date(2026, 2, 16));
    });
    const bar = q(
      '.andes-event-calendar__allday [data-event^="trip"]',
    ) as HTMLElement;

    expect(bar).not.toBeNull();
    expect(bar.style.getPropertyValue('--from')).toBe('0');
    expect(bar.style.getPropertyValue('--span')).toBe('3');
  });

  it('cuts a timed event at midnight in the days it crosses', async () => {
    const { qa, host, fixture } = await setup((h) => h.view.set('week'));
    host.date.set(new Date(2026, 2, 18));
    await settle(fixture);
    const parts = qa('[data-event^="night"]');

    expect(parts).toHaveLength(2);
    expect(must(parts[0]).hasAttribute('data-continues-after')).toBe(true);
    expect(must(parts[1]).hasAttribute('data-continues-before')).toBe(true);
  });

  it('limits the hours, and the length of a row, with hourRange and slotMinutes', async () => {
    const hours = await setup((h) => {
      h.view.set('week');
      h.hourRange.set([8, 18]);
    });
    const quarter = await setup((h) => {
      h.view.set('day');
      h.slotMinutes.set(15);
    });
    const hourly = await setup((h) => {
      h.view.set('day');
      h.slotMinutes.set(60);
    });

    expect(hours.qa('.andes-event-calendar__slot-row')).toHaveLength(20);
    // The first line is the top edge: it has no label, so none is cut off.
    expect(
      must(
        hours.qa(
          '.andes-event-calendar__hour > span:not(.andes-event-calendar__sr)',
        )[0],
      ).textContent,
    ).toBe('9 AM');
    expect(
      must(hours.qa('.andes-event-calendar__slot-row')[0]).hasAttribute(
        'data-hour',
      ),
    ).toBe(true);
    expect(quarter.qa('.andes-event-calendar__slot-row')).toHaveLength(96);
    expect(hourly.qa('.andes-event-calendar__slot-row')).toHaveLength(24);
  });

  it('shades the hours off work', async () => {
    const { qa } = await setup((h) => {
      h.view.set('week');
      h.workingHours.set({ from: '09:00', to: '17:00', days: [1, 2, 3, 4, 5] });
    });
    const off = (key: string) =>
      must(qa(`[data-cell][data-start="${key}"]`)[0]).hasAttribute('data-off');

    expect(off('2026-03-11T08:30')).toBe(true);
    expect(off('2026-03-11T09:00')).toBe(false);
    expect(off('2026-03-11T16:30')).toBe(false);
    expect(off('2026-03-11T17:00')).toBe(true);
    // A day the hours do not cover is off all day.
    expect(off('2026-03-14T12:00')).toBe(true);
  });

  it('marks the time now', async () => {
    const { q, qa } = await setup((h) => h.view.set('week'));
    const now = q('.andes-event-calendar__now') as HTMLElement;

    expect(now).not.toBeNull();
    // One line, across the column of today, which is the third of the week.
    expect(qa('.andes-event-calendar__now')).toHaveLength(1);
    expect(
      now
        .closest('.andes-event-calendar__column-events')
        ?.getAttribute('style'),
    ).toBe('grid-column: 4;');
    // 10:20 of 24 hours, as the fraction the line is placed from.
    const grid = q('.andes-event-calendar__timegrid') as HTMLElement;
    expect(parseFloat(grid.style.getPropertyValue('--now'))).toBeCloseTo(
      620 / 1440,
      5,
    );
  });

  it('draws no now line when today is not shown', async () => {
    const { q } = await setup((h) => {
      h.view.set('week');
      h.today.set(new Date(2026, 5, 1, 10));
    });

    expect(q('.andes-event-calendar__now')).toBeNull();
  });

  it('names each slot with its date and time', async () => {
    const { cell } = await setup((h) => h.view.set('day'));

    expect(cell('2026-03-11T09:30').getAttribute('aria-label')).toBe(
      'Wednesday, March 11, 2026 at 9:30 AM',
    );
  });
});

describe('AndesEventCalendar resource columns', () => {
  const resourced = () =>
    setup((h) => {
      h.view.set('day');
      h.resources.set(ROOMS);
      h.events.set([
        ...sample(),
        {
          id: 'fullday',
          title: 'Booked',
          start: at(11),
          end: at(12),
          allDay: true,
          resourceId: 'b',
        },
      ]);
    });

  it('draws a column per resource, with the date under its name', async () => {
    const { qa } = await resourced();

    expect(
      qa('.andes-event-calendar__resource-head').map((h) =>
        h.textContent?.trim(),
      ),
    ).toEqual(['Studio A', 'Studio B']);
    // One day: each resource has one column, headed by the date.
    expect(qa('.andes-event-calendar__column-head')).toHaveLength(2);
    expect(
      qa('.andes-event-calendar__column-head').map((head) =>
        head
          .querySelector('.andes-event-calendar__date-number')
          ?.textContent?.trim(),
      ),
    ).toEqual(['11', '11']);
    expect(
      must(qa('.andes-event-calendar__slot-row')[0]).querySelectorAll(
        '[data-cell]',
      ),
    ).toHaveLength(2);
    expect(
      must(qa('[data-cell][data-start="2026-03-11T10:00"]')[0]).getAttribute(
        'aria-label',
      ),
    ).toContain('Studio A');
  });

  it('puts each event in the column of its resource, and drops the ones without', async () => {
    const { qa, eventEl } = await resourced();
    const column = (title: string) =>
      eventEl(title).closest(
        '.andes-event-calendar__column-events',
      ) as HTMLElement;

    expect(column('Design review').style.gridColumn).toBe('2');
    expect(column('Sprint planning').style.gridColumn).toBe('3');
    // "Maintenance" and "Product launch" name no resource.
    expect(
      qa('[data-event]').map((e) =>
        nameOf(e.querySelector('.andes-event-calendar__title-text')),
      ),
    ).not.toContain('Maintenance');
  });

  it('stacks the all-day events of each column', async () => {
    const { q } = await resourced();

    expect(
      q(
        '.andes-event-calendar__allday-cell[data-col="1"] [data-event^="fullday"]',
      ),
    ).not.toBeNull();
    expect(
      q('.andes-event-calendar__allday-cell[data-col="0"] [data-event]'),
    ).toBeNull();
  });

  it('puts the days of the week under each resource, with a firmer line between resources', async () => {
    const { qa } = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });
    const heads = qa('.andes-event-calendar__resource-head');

    expect(heads).toHaveLength(2);
    expect(heads.map((head) => head.style.getPropertyValue('--span'))).toEqual([
      '7',
      '7',
    ]);
    expect(qa('.andes-event-calendar__column-head')).toHaveLength(14);
    expect(
      must(qa('.andes-event-calendar__slot-row')[0]).querySelectorAll(
        '[data-cell]',
      ),
    ).toHaveLength(14);
    // Only the first day of the second resource starts a group.
    expect(
      qa('.andes-event-calendar__column-head[data-group-start]'),
    ).toHaveLength(1);
    expect(
      must(qa('.andes-event-calendar__column-head')[7]).hasAttribute(
        'data-group-start',
      ),
    ).toBe(true);
    expect(
      must(qa('.andes-event-calendar__slot-row')[0]).querySelectorAll(
        '[data-group-start]',
      ),
    ).toHaveLength(1);
  });

  it('draws the line of the time now across today in each resource, and only there', async () => {
    const { qa } = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });
    const lines = qa('.andes-event-calendar__now');

    expect(lines).toHaveLength(2);
    expect(
      lines.map((line) =>
        line
          .closest('.andes-event-calendar__column-events')
          ?.getAttribute('style'),
      ),
    ).toEqual(['grid-column: 4;', 'grid-column: 11;']);
  });

  it('cuts a long resource name short instead of wrapping it', async () => {
    const { qa } = await setup((h) => {
      h.view.set('day');
      h.resources.set([
        {
          id: 'a',
          label: 'The very long name of a studio room',
          color: 'teal',
        },
      ]);
    });

    expect(
      must(qa('.andes-event-calendar__resource-head')[0]).getAttribute('title'),
    ).toBe('The very long name of a studio room');
    expect(
      must(qa('.andes-event-calendar__resource-name')[0]).textContent?.trim(),
    ).toBe('The very long name of a studio room');
  });

  it('names the resource in the name of an event', async () => {
    const { eventEl } = await resourced();

    expect(nameOf(eventEl('Design review'))).toContain('Studio A');
  });
});

describe('AndesEventCalendar details', () => {
  const popover = () =>
    document.querySelector(
      '.andes-event-calendar__detail',
    ) as HTMLElement | null;

  afterEach(() => {
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  });

  it('emits eventClick and opens the details in a popover', async () => {
    const { host, fixture, eventEl } = await setup();

    eventEl('Design review').click();
    await settle(fixture);

    expect(host.clicks).toHaveLength(1);
    expect(must(host.clicks[0]).event.id).toBe('review');
    expect(keyOf(must(host.clicks[0]).start)).toBe('2026-03-11');
    expect(must(host.clicks[0]).resource).toBeNull();
    expect(popover()?.textContent).toContain('Design review');
    expect(popover()?.textContent).toContain('Wednesday, March 11, 2026');
  });

  it('opens on Enter and Space, and closes on Escape', async () => {
    const { host, fixture, eventEl } = await setup();

    press(eventEl('Design review'), 'Enter');
    await settle(fixture);
    expect(host.clicks).toHaveLength(1);
    expect(popover()).not.toBeNull();

    press(eventEl('Design review'), 'Escape');
    await settle(fixture);
    expect(popover()).toBeNull();

    press(eventEl('Lunch'), ' ');
    await settle(fixture);
    expect(host.clicks).toHaveLength(2);
  });

  it('says the repeat of a repeating event, and its resource', async () => {
    const { fixture, eventEl } = await setup((h) => {
      h.resources.set(ROOMS);
      h.events.set([
        {
          id: 'r',
          title: 'Retro',
          start: at(11, 15),
          end: at(11, 16),
          resourceId: 'a',
          recurrence: { freq: 'WEEKLY', interval: 2 },
        },
      ]);
    });

    eventEl('Retro').click();
    await settle(fixture);

    expect(popover()?.textContent).toContain('Studio A');
    expect(popover()?.textContent).toContain(
      'Repeats: Every 2 weeks on Wednesday',
    );
  });

  it('opens nothing with detail="none", and still emits eventClick', async () => {
    const { host, fixture, eventEl } = await setup((h) => h.detail.set('none'));

    eventEl('Design review').click();
    await settle(fixture);

    expect(host.clicks).toHaveLength(1);
    expect(popover()).toBeNull();
  });

  it('draws its body with detailTemplate, which can close it', async () => {
    const { fixture, eventEl } = await setup((h) =>
      h.useDetailTemplate.set(true),
    );

    eventEl('Design review').click();
    await settle(fixture);

    expect(
      popover()?.querySelector('[data-test="detail-own"]')?.textContent,
    ).toBe('Design review');

    (
      popover()?.querySelector('[data-test="detail-close"]') as HTMLElement
    ).click();
    await settle(fixture);

    expect(popover()).toBeNull();
  });

  it('offers Edit and Delete only when editable and the event is not disabled', async () => {
    const readOnly = await setup();
    readOnly.eventEl('Design review').click();
    await settle(readOnly.fixture);
    expect(
      popover()?.querySelector('.andes-event-calendar__detail-actions'),
    ).toBeNull();
    press(readOnly.eventEl('Design review'), 'Escape');
    await settle(readOnly.fixture);
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());

    const editable = await setup((h) => h.editable.set(true));
    editable.eventEl('Design review').click();
    await settle(editable.fixture);
    expect(
      Array.from(popover()?.querySelectorAll('andes-button') ?? []).map((b) =>
        b.textContent?.trim(),
      ),
    ).toEqual(['Edit', 'Delete']);
  });

  it('asks to delete from the details', async () => {
    const { host, fixture, eventEl } = await setup((h) => h.editable.set(true));

    eventEl('Design review').click();
    await settle(fixture);
    (
      popover()?.querySelectorAll('andes-button button')[1] as HTMLElement
    ).click();
    await settle(fixture);

    expect(host.deletes.map((d) => d.event.id)).toEqual(['review']);
  });
});

describe('AndesEventCalendar creating', () => {
  const dialog = () =>
    document.querySelector('andes-event-calendar-editor') as HTMLElement | null;

  afterEach(() => {
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  });

  it('chooses a range of slots by dragging, and reports it', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    over(cell('2026-03-13T11:00'));
    up(document.body);
    await settle(fixture);

    expect(host.selects).toHaveLength(1);
    expect(must(host.selects[0]).allDay).toBe(false);
    expect(must(host.selects[0]).start).toEqual(at(13, 9));
    expect(must(host.selects[0]).end).toEqual(at(13, 11, 30));
    expect(must(host.selects[0]).resourceId).toBeNull();
    // The range stays marked.
    expect(cell('2026-03-13T10:30').hasAttribute('data-range')).toBe(true);
    expect(cell('2026-03-13T11:30').hasAttribute('data-range')).toBe(false);
  });

  it('reads a drag upwards the same way', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    down(cell('2026-03-13T11:00'));
    over(cell('2026-03-13T09:00'));
    up(document.body);
    await settle(fixture);

    expect(must(host.selects[0]).start).toEqual(at(13, 9));
    expect(must(host.selects[0]).end).toEqual(at(13, 11, 30));
  });

  it('keeps a drag inside the column it began in', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    over(cell('2026-03-14T14:00'));
    up(document.body);
    await settle(fixture);

    expect(must(host.selects[0]).start).toEqual(at(13, 9));
    expect(must(host.selects[0]).end).toEqual(at(14, 14, 30));
  });

  it('chooses days of the month, as an all-day range', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.editable.set(true);
      h.editor.set('none');
    });

    down(cell('2026-03-24'));
    over(cell('2026-03-26'));
    up(document.body);
    await settle(fixture);

    expect(must(host.selects[0]).allDay).toBe(true);
    expect(must(host.selects[0]).start).toEqual(at(24));
    expect(must(host.selects[0]).end).toEqual(at(27));
    expect(cell('2026-03-25').hasAttribute('data-range')).toBe(true);
  });

  it('chooses days in the all-day row of the week', async () => {
    const { host, fixture, q } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });
    const cells = Array.from(
      q('.andes-event-calendar__allday')?.querySelectorAll('[data-cell]') ?? [],
    );

    down(must(cells[1]));
    over(must(cells[3]));
    up(document.body);
    await settle(fixture);

    expect(must(host.selects[0]).allDay).toBe(true);
    expect(must(host.selects[0]).start).toEqual(at(10));
    expect(must(host.selects[0]).end).toEqual(at(13));
  });

  it('does nothing for a click without a drag', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(cell('2026-03-13T09:00'));
    up(document.body);
    await settle(fixture);

    expect(host.selects).toEqual([]);
    expect(dialog()).toBeNull();
  });

  it('chooses one slot on a double click', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    cell('2026-03-13T09:30').dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true }),
    );
    await settle(fixture);

    expect(must(host.selects[0]).start).toEqual(at(13, 9, 30));
    expect(must(host.selects[0]).end).toEqual(at(13, 10));
  });

  it('chooses nothing when the calendar is not editable', async () => {
    const { host, fixture, cell } = await setup((h) => h.view.set('week'));

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up(document.body);
    cell('2026-03-13T09:30').dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true }),
    );
    await settle(fixture);

    expect(host.selects).toEqual([]);
  });

  it('reports the resource of the column', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('day');
      h.resources.set(ROOMS);
      h.editable.set(true);
      h.editor.set('none');
    });

    down(cell('2026-03-11T14:00', 1));
    over(cell('2026-03-11T15:00', 1));
    up(document.body);
    await settle(fixture);

    expect(must(host.selects[0]).resourceId).toBe('b');
  });

  it('opens the editor with the range', async () => {
    const { fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up(document.body);
    await settle(fixture);

    const editor = fixture.debugElement.query(
      By.directive(AndesEventCalendarEditor),
    );
    expect(editor).not.toBeNull();
    expect(
      document.querySelector('andes-dialog-content')?.textContent,
    ).toContain('New event');
    const draft = (
      editor.componentInstance as AndesEventCalendarEditor
    ).draft();
    expect(draft.id).toBeNull();
    expect(draft.start).toEqual(at(13, 9));
    expect(draft.end).toEqual(at(13, 10, 30));
    expect(draft.allDay).toBe(false);
  });

  it('creates the event when the editor saves, and never adds it itself', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up(document.body);
    await settle(fixture);
    const editor = fixture.debugElement.query(
      By.directive(AndesEventCalendarEditor),
    ).componentInstance as AndesEventCalendarEditor;

    editor.saved.emit({
      id: null,
      title: 'Planning',
      start: at(13, 9),
      end: at(13, 10, 30),
      allDay: false,
      color: 'teal',
      resourceId: null,
      recurrence: { freq: 'WEEKLY' },
    });
    await settle(fixture);

    expect(host.creates).toHaveLength(1);
    expect(must(host.creates[0]).event).toMatchObject({
      title: 'Planning',
      color: 'teal',
      recurrence: { freq: 'WEEKLY' },
    });
    expect(must(host.creates[0]).event.id).toMatch(/^event-/);
    expect(host.events()).toHaveLength(5);
    expect(dialog()).toBeNull();
  });

  it('closes the editor and clears the range on cancel', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up(document.body);
    await settle(fixture);

    fixture.debugElement
      .query(By.directive(AndesEventCalendarEditor))
      .componentInstance.cancelled.emit();
    await settle(fixture);

    expect(dialog()).toBeNull();
    expect(host.creates).toEqual([]);
    expect(cell('2026-03-13T09:30').hasAttribute('data-range')).toBe(false);
  });
});

describe('AndesEventCalendar moving and resizing', () => {
  it('moves an event to the slot the pointer reaches, keeping its length', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00'));
    up(document.body);
    await settle(fixture);

    expect(host.changes).toHaveLength(1);
    expect(must(host.changes[0]).source).toBe('move');
    expect(must(host.changes[0]).start).toEqual(at(13, 14));
    expect(must(host.changes[0]).end).toEqual(at(13, 15, 30));
    expect(must(host.changes[0]).event).toMatchObject({
      id: 'review',
      title: 'Design review',
    });
    expect(must(host.changes[0]).recurring).toBe(false);
    // The calendar does not apply it.
    expect(must(host.events()[0]).start).toEqual(at(11, 10));
  });

  it('shows the event where it would land while it is dragged', async () => {
    const { fixture, cell, eventEl, qa } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00'));
    await settle(fixture);

    const moved = qa('[data-event^="review"]')[0];
    expect(must(moved).hasAttribute('data-dragged')).toBe(true);
    expect(
      (
        must(moved).closest(
          '.andes-event-calendar__column-events',
        ) as HTMLElement
      ).style.gridColumn,
    ).toBe('6');
    expect(
      fixture.nativeElement
        .querySelector('andes-event-calendar')
        .getAttribute('data-dragging'),
    ).toBe('move');

    up(document.body);
    await settle(fixture);
    expect(
      fixture.nativeElement
        .querySelector('andes-event-calendar')
        .hasAttribute('data-dragging'),
    ).toBe(false);
  });

  it('moves an event to another resource column', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('day');
      h.resources.set(ROOMS);
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-11T10:00', 1));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).resourceId).toBe('b');
    expect(must(host.changes[0]).event.resourceId).toBe('b');
  });

  it('resizes by the bottom edge', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    const handle = eventEl('Design review').querySelector(
      '[data-handle="end"]',
    ) as HTMLElement;

    down(handle);
    over(cell('2026-03-11T13:00'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).source).toBe('resize');
    expect(must(host.changes[0]).start).toEqual(at(11, 10));
    expect(must(host.changes[0]).end).toEqual(at(11, 13, 30));
  });

  it('never resizes to nothing', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    const handle = eventEl('Design review').querySelector(
      '[data-handle="end"]',
    ) as HTMLElement;

    down(handle);
    over(cell('2026-03-11T08:00'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).end).toEqual(at(11, 10, 30));
  });

  it('moves a bar of the month by days, and keeps its length', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) =>
      h.editable.set(true),
    );

    down(eventEl('Product launch'));
    over(cell('2026-03-24'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).start).toEqual(at(24));
    expect(must(host.changes[0]).end).toEqual(at(27));
  });

  it('resizes a bar of the month by its end', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) =>
      h.editable.set(true),
    );
    const handle = eventEl('Product launch').querySelector(
      '[data-handle="end"]',
    ) as HTMLElement;

    down(handle);
    over(cell('2026-03-20'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).start).toEqual(at(16));
    expect(must(host.changes[0]).end).toEqual(at(21));
  });

  it('moves a one-line event to another day and keeps its time', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) =>
      h.editable.set(true),
    );

    down(eventEl('Design review'));
    over(cell('2026-03-25'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).start).toEqual(at(25, 10));
    expect(must(host.changes[0]).end).toEqual(at(25, 11, 30));
  });

  it('moves the whole series when it moves one repeat of a repeating event', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.events.set([
        {
          id: 's',
          title: 'Standup',
          start: at(2, 9, 30),
          end: at(2, 9, 45),
          recurrence: { freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] },
        },
      ]);
    });

    down(eventEl('Standup'));
    over(cell('2026-03-10T11:00'));
    up(document.body);
    await settle(fixture);

    expect(must(host.changes[0]).recurring).toBe(true);
    expect(must(host.changes[0]).start).toEqual(at(3, 11));
  });

  it('does not move or resize a disabled event, or in a calendar that is not editable', async () => {
    const disabled = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    down(disabled.eventEl('Lunch'));
    over(disabled.cell('2026-03-12T16:00'));
    up(document.body);
    await settle(disabled.fixture);
    expect(disabled.host.changes).toEqual([]);

    const readOnly = await setup((h) => h.view.set('week'));
    down(readOnly.eventEl('Design review'));
    over(readOnly.cell('2026-03-13T14:00'));
    up(document.body);
    await settle(readOnly.fixture);
    expect(readOnly.host.changes).toEqual([]);
    expect(readOnly.qa('[data-handle]')).toHaveLength(0);
  });

  it('draws handles only on events that can change', async () => {
    const { eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    expect(
      eventEl('Design review').querySelector('[data-handle]'),
    ).not.toBeNull();
    expect(eventEl('Lunch').querySelector('[data-handle]')).toBeNull();
  });

  it('does not open the event when a drag ends on it', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00'));
    up(document.body);
    eventEl('Design review').click();
    await settle(fixture);

    expect(host.clicks).toEqual([]);
  });

  it('cancels a drag with pointercancel', async () => {
    const { host, fixture, cell, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00'));
    document.dispatchEvent(new MouseEvent('pointercancel'));
    up(document.body);
    await settle(fixture);

    expect(host.changes).toEqual([]);
  });

  it('announces what moved', async () => {
    const { fixture, cell, eventEl, q } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    down(eventEl('Design review'));
    over(cell('2026-03-13T14:00'));
    up(document.body);
    await settle(fixture);

    expect(q('[role="status"]')?.textContent).toContain(
      'Design review moved to',
    );
  });
});

describe('AndesEventCalendar keyboard', () => {
  it('moves by day with the arrows, and by week with up and down', async () => {
    const { host, fixture, cell } = await setup();

    press(cell('2026-03-11'), 'ArrowRight');
    await settle(fixture);
    expect(cell('2026-03-12').getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-12'), 'ArrowDown');
    await settle(fixture);
    expect(cell('2026-03-19').getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-19'), 'ArrowUp');
    press(cell('2026-03-12'), 'ArrowLeft');
    await settle(fixture);
    expect(cell('2026-03-11').getAttribute('tabindex')).toBe('0');
    expect(keyOf(host.date())).toBe('2026-03-11');
  });

  it('goes to the start and end of the week with Home and End', async () => {
    const { fixture, cell } = await setup();

    press(cell('2026-03-11'), 'End');
    await settle(fixture);
    expect(cell('2026-03-15').getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-15'), 'Home');
    await settle(fixture);
    expect(cell('2026-03-09').getAttribute('tabindex')).toBe('0');
  });

  it('crosses into the next month and moves the grid with it', async () => {
    const { host, fixture, cell, calendar } = await setup();

    press(cell('2026-03-11'), 'ArrowDown');
    press(cell('2026-03-18'), 'ArrowDown');
    press(cell('2026-03-25'), 'ArrowDown');
    await settle(fixture);
    press(cell('2026-04-01'), 'ArrowDown');
    await settle(fixture);

    expect(keyOf(host.date())).toBe('2026-04-08');
    expect(
      calendar
        .querySelector('.andes-event-calendar__heading')
        ?.textContent?.trim(),
    ).toBe('April 2026');
  });

  it('pages by period with PageUp and PageDown', async () => {
    const { host, fixture, cell } = await setup();

    press(cell('2026-03-11'), 'PageDown');
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-04-11');

    press(cell('2026-04-11'), 'PageUp');
    press(cell('2026-04-11'), 'PageUp');
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-02-11');
  });

  it('flips left and right in a right-to-left document', async () => {
    const { fixture, cell } = await setup();
    (fixture.nativeElement as HTMLElement).setAttribute('dir', 'rtl');
    await settle(fixture);

    press(cell('2026-03-11'), 'ArrowLeft');
    await settle(fixture);

    expect(cell('2026-03-12').getAttribute('tabindex')).toBe('0');
  });

  it('opens the day on Enter when the calendar is read only', async () => {
    const { host, fixture, cell } = await setup();

    press(cell('2026-03-12'), 'Enter');
    await settle(fixture);

    expect(host.view()).toBe('day');
    expect(keyOf(host.date())).toBe('2026-03-12');
  });

  it('moves by slot and column in the week', async () => {
    const { fixture, cell } = await setup((h) => h.view.set('week'));

    press(cell('2026-03-11T10:00'), 'ArrowDown');
    await settle(fixture);
    expect(cell('2026-03-11T10:30').getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-11T10:30'), 'ArrowRight');
    await settle(fixture);
    expect(cell('2026-03-12T10:30').getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-12T10:30'), 'ArrowUp');
    press(cell('2026-03-12T10:00'), 'ArrowLeft');
    await settle(fixture);
    expect(cell('2026-03-11T10:00').getAttribute('tabindex')).toBe('0');
  });

  it('goes from the first slot up to the all-day row and back', async () => {
    const { fixture, cell, q } = await setup((h) => h.view.set('week'));
    const first = cell('2026-03-11T00:00');

    press(first, 'ArrowUp');
    await settle(fixture);
    const allDay = q(
      '.andes-event-calendar__allday [data-col="2"]',
    ) as HTMLElement;
    expect(allDay.getAttribute('tabindex')).toBe('0');

    press(allDay, 'ArrowDown');
    await settle(fixture);
    expect(cell('2026-03-11T00:00').getAttribute('tabindex')).toBe('0');
  });

  it('moves by column of the day with Home and End in resource columns', async () => {
    const { fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });

    // Studio A holds columns 0 to 6, one per day; Wednesday is the third.
    press(cell('2026-03-11T10:00', 2), 'End');
    await settle(fixture);
    expect(cell('2026-03-15T10:00', 6).getAttribute('tabindex')).toBe('0');

    press(cell('2026-03-15T10:00', 6), 'Home');
    await settle(fixture);
    expect(cell('2026-03-09T10:00', 0).getAttribute('tabindex')).toBe('0');
  });

  it('extends a selection with Shift and an arrow, confirms it with Enter and cancels it with Escape', async () => {
    const { host, fixture, cell } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    press(cell('2026-03-11T09:00'), 'ArrowDown', { shiftKey: true });
    press(cell('2026-03-11T09:30'), 'ArrowDown', { shiftKey: true });
    await settle(fixture);
    expect(cell('2026-03-11T10:00').hasAttribute('data-range')).toBe(true);

    press(cell('2026-03-11T10:00'), 'Escape');
    await settle(fixture);
    expect(cell('2026-03-11T10:00').hasAttribute('data-range')).toBe(false);

    press(cell('2026-03-11T10:00'), 'ArrowDown', { shiftKey: true });
    press(cell('2026-03-11T10:30'), 'ArrowDown', { shiftKey: true });
    await settle(fixture);
    press(cell('2026-03-11T11:00'), 'Enter');
    await settle(fixture);

    expect(host.selects).toHaveLength(1);
    expect(must(host.selects[0]).start).toEqual(at(11, 10));
    expect(must(host.selects[0]).end).toEqual(at(11, 11, 30));
  });

  it('chooses the slot under the cursor with Enter, and days in the month', async () => {
    const week = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });
    press(week.cell('2026-03-11T10:00'), 'Enter');
    await settle(week.fixture);

    expect(must(week.host.selects[0]).start).toEqual(at(11, 10));
    expect(must(week.host.selects[0]).end).toEqual(at(11, 10, 30));

    const month = await setup((h) => {
      h.editable.set(true);
      h.editor.set('none');
    });
    press(month.cell('2026-03-11'), 'ArrowRight', { shiftKey: true });
    press(month.cell('2026-03-12'), 'ArrowRight', { shiftKey: true });
    press(month.cell('2026-03-13'), 'Enter');
    await settle(month.fixture);

    expect(must(month.host.selects[0]).allDay).toBe(true);
    expect(must(month.host.selects[0]).start).toEqual(at(11));
    expect(must(month.host.selects[0]).end).toEqual(at(14));
  });

  it('moves an event with Alt and the arrows, in the week', async () => {
    const { host, fixture, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    press(eventEl('Design review'), 'ArrowDown', { altKey: true });
    await settle(fixture);
    expect(must(host.changes[0]).source).toBe('move');
    expect(must(host.changes[0]).start).toEqual(at(11, 10, 30));
    expect(must(host.changes[0]).end).toEqual(at(11, 12));

    press(eventEl('Design review'), 'ArrowRight', { altKey: true });
    expect(must(host.changes[1]).start).toEqual(at(12, 10));

    press(eventEl('Design review'), 'ArrowLeft', { altKey: true });
    expect(must(host.changes[2]).start).toEqual(at(10, 10));

    press(eventEl('Design review'), 'ArrowUp', { altKey: true });
    expect(must(host.changes[3]).start).toEqual(at(11, 9, 30));
  });

  it('resizes an event with Alt, Shift and the arrows', async () => {
    const { host, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });

    press(eventEl('Design review'), 'ArrowDown', {
      altKey: true,
      shiftKey: true,
    });
    expect(must(host.changes[0]).source).toBe('resize');
    expect(must(host.changes[0]).end).toEqual(at(11, 12));
    expect(must(host.changes[0]).start).toEqual(at(11, 10));

    press(eventEl('Design review'), 'ArrowUp', {
      altKey: true,
      shiftKey: true,
    });
    expect(must(host.changes[1]).end).toEqual(at(11, 11));
  });

  it('moves and resizes in the month by days and weeks', async () => {
    const { host, eventEl } = await setup((h) => h.editable.set(true));

    press(eventEl('Product launch'), 'ArrowRight', { altKey: true });
    expect(must(host.changes[0]).start).toEqual(at(17));
    expect(must(host.changes[0]).end).toEqual(at(20));

    press(eventEl('Product launch'), 'ArrowDown', { altKey: true });
    expect(must(host.changes[1]).start).toEqual(at(23));

    press(eventEl('Product launch'), 'ArrowRight', {
      altKey: true,
      shiftKey: true,
    });
    expect(must(host.changes[2]).end).toEqual(at(20));
    expect(must(host.changes[2]).start).toEqual(at(16));

    press(eventEl('Design review'), 'ArrowRight', { altKey: true });
    expect(must(host.changes[3]).start).toEqual(at(12, 10));
  });

  it('mirrors Alt and the arrows in right-to-left', async () => {
    const { fixture, host, eventEl } = await setup((h) => h.editable.set(true));
    (fixture.nativeElement as HTMLElement).setAttribute('dir', 'rtl');
    await settle(fixture);

    press(eventEl('Product launch'), 'ArrowLeft', { altKey: true });

    expect(must(host.changes[0]).start).toEqual(at(17));
  });

  it('does not move what it must not', async () => {
    const readOnly = await setup();
    press(readOnly.eventEl('Design review'), 'ArrowDown', { altKey: true });
    expect(readOnly.host.changes).toEqual([]);

    const disabled = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
    });
    press(disabled.eventEl('Lunch'), 'ArrowDown', { altKey: true });
    press(disabled.eventEl('Lunch'), 'Delete');
    expect(disabled.host.changes).toEqual([]);
    expect(disabled.host.deletes).toEqual([]);
  });

  it('asks to delete with Delete or Backspace, in an editable calendar', async () => {
    const { host, eventEl } = await setup((h) => h.editable.set(true));

    press(eventEl('Design review'), 'Delete');
    press(eventEl('Product launch'), 'Backspace');

    expect(host.deletes.map((d) => d.event.id)).toEqual(['review', 'trip']);
  });

  it('describes the keys on the events, for a screen reader', async () => {
    const { eventEl, q } = await setup((h) => h.editable.set(true));
    const hint = eventEl('Design review').getAttribute(
      'aria-describedby',
    ) as string;

    expect(q(`#${hint}`)?.textContent).toContain('Alt');
  });
});

describe('AndesEventCalendar editor', () => {
  afterEach(() => {
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  });

  async function edit(prepare?: (host: Host) => void) {
    const setupResult = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      prepare?.(h);
    });
    setupResult.eventEl('Design review').click();
    await settle(setupResult.fixture);
    (
      document.querySelector(
        '.andes-event-calendar__detail-actions andes-button button',
      ) as HTMLElement
    ).click();
    await settle(setupResult.fixture);
    const editor = setupResult.fixture.debugElement.query(
      By.directive(AndesEventCalendarEditor),
    ).componentInstance as AndesEventCalendarEditor;
    return { ...setupResult, editor };
  }

  it('opens an event for editing from its details, with a Delete button', async () => {
    const { editor } = await edit();

    expect(editor.draft()).toMatchObject({
      id: 'review',
      title: 'Design review',
      color: 'purple',
      resourceId: 'a',
      allDay: false,
    });
    expect(editor.deletable()).toBe(true);
    expect(
      document.querySelector('andes-event-calendar-editor')?.textContent,
    ).toContain('Delete');
  });

  it('reports the edit as a change of the event with source "editor"', async () => {
    const { host, fixture, editor } = await edit();

    editor.saved.emit({
      id: 'review',
      title: 'Design review (moved)',
      start: at(11, 15),
      end: at(11, 16),
      allDay: false,
      color: null,
      resourceId: null,
      recurrence: null,
    });
    await settle(fixture);

    expect(host.changes).toHaveLength(1);
    expect(must(host.changes[0]).source).toBe('editor');
    expect(must(host.changes[0]).event).toMatchObject({
      id: 'review',
      title: 'Design review (moved)',
      start: at(11, 15),
      end: at(11, 16),
    });
    expect(must(host.changes[0]).event.color).toBeUndefined();
    expect(must(host.changes[0]).event.recurrence).toBeUndefined();
    expect(must(host.changes[0]).recurring).toBe(false);
  });

  it('asks to delete from the editor', async () => {
    const { host, fixture, editor } = await edit();

    editor.deleted.emit();
    await settle(fixture);

    expect(host.deletes.map((d) => d.event.id)).toEqual(['review']);
    expect(document.querySelector('andes-event-calendar-editor')).toBeNull();
  });

  it('opens no dialog with editor="none"', async () => {
    const { fixture, eventEl } = await setup((h) => {
      h.view.set('week');
      h.editable.set(true);
      h.editor.set('none');
    });

    eventEl('Design review').click();
    await settle(fixture);

    expect(
      document.querySelector(
        '.andes-event-calendar__detail-actions andes-button',
      )?.textContent,
    ).not.toContain('Edit');
  });
});

describe('AndesEventCalendar toolbar and design', () => {
  const clean = () =>
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());

  afterEach(clean);

  const buttons = (calendar: HTMLElement) =>
    Array.from(calendar.querySelectorAll('.andes-event-calendar__nav button'));

  it('has no "Add event" button unless the calendar is editable', async () => {
    const { q } = await setup();

    expect(q('[data-add-event]')).toBeNull();
  });

  it('puts a primary "Add event" button first in the toolbar of an editable calendar', async () => {
    const { calendar, q, fixture } = await setup((h) => h.editable.set(true));
    const add = q('[data-add-event]') as HTMLElement;
    const instances = fixture.debugElement
      .queryAll(By.directive(AndesButton))
      .map((button) => button.componentInstance as AndesButton);

    expect(buttons(calendar).map((b) => b.textContent?.trim())).toEqual([
      'Add event',
      'Today',
      '',
      '',
    ]);
    expect(add.textContent?.trim()).toBe('Add event');
    // The first button is the primary one; the toolbar's controls all use the default size.
    expect(must(instances[0]).variant()).toBe('primary');
    expect(instances.slice(0, 4).map((b) => b.size())).toEqual([
      undefined,
      undefined,
      'icon',
      'icon',
    ]);
  });

  it('hides the "Add event" button with showAddEvent', async () => {
    const { q } = await setup((h) => {
      h.editable.set(true);
      h.showAddEvent.set(false);
    });

    expect(q('[data-add-event]')).toBeNull();
  });

  it('draws the segmented view switch at its default size', async () => {
    const { fixture } = await setup();
    const segmented = fixture.debugElement.query(By.directive(AndesSegmented))
      .componentInstance as AndesSegmented;

    expect(segmented.size()).toBeUndefined();
  });

  it('starts an event on the next free whole hour of today when "Add event" is pressed', async () => {
    // 11:00 is taken by "Sprint planning" (10:30 to 12:00): the first free hour is 12:00.
    const { host, fixture, q } = await setup((h) => h.editable.set(true));
    (q('[data-add-event] button') as HTMLElement).click();
    await settle(fixture);

    expect(host.selects).toHaveLength(1);
    expect(must(host.selects[0]).allDay).toBe(false);
    expect(must(host.selects[0]).start).toEqual(at(11, 12));
    expect(must(host.selects[0]).end).toEqual(at(11, 13));
    expect(
      document.querySelector('andes-event-calendar-editor'),
    ).not.toBeNull();
  });

  it('starts at 9:00 on another day, and at the start of the working hours', async () => {
    const other = await setup((h) => {
      h.editable.set(true);
      h.date.set(new Date(2026, 2, 20));
    });
    other.instance.addEvent();
    await settle(other.fixture);
    expect(must(other.host.selects[0]).start).toEqual(at(20, 9));
    clean();

    const worked = await setup((h) => {
      h.editable.set(true);
      h.editor.set('none');
      h.date.set(new Date(2026, 2, 20));
      h.workingHours.set({ from: '08:30', to: '17:00' });
    });
    worked.instance.addEvent();
    await settle(worked.fixture);
    expect(must(worked.host.selects[0]).start).toEqual(at(20, 8, 30));
  });

  it('addEvent does nothing in a calendar that is not editable', async () => {
    const { host, instance, fixture } = await setup();
    instance.addEvent();
    await settle(fixture);

    expect(host.selects).toHaveLength(0);
  });

  it('hands the custom toolbar the addEvent action', async () => {
    const { host, fixture, root } = await setup((h) => {
      h.useToolbarTemplate.set(true);
      h.editable.set(true);
    });
    expect(root.querySelector('[data-test="tb-title"]')).not.toBeNull();
    expect(host.selects).toHaveLength(0);
    await settle(fixture);
  });

  it('draws the week number chip in the corner of the week and the day, and hides it on request', async () => {
    const { q, host, fixture } = await setup((h) => h.view.set('week'));

    expect(q('.andes-event-calendar__week-chip')?.textContent?.trim()).toBe(
      'W 11',
    );

    host.view.set('day');
    await settle(fixture);
    expect(q('.andes-event-calendar__week-chip')?.textContent?.trim()).toBe(
      'W 11',
    );

    host.showWeekNumbers.set(false);
    await settle(fixture);
    expect(q('.andes-event-calendar__week-chip')).toBeNull();
  });

  it('words the week number chip through labels', async () => {
    const { q } = await setup((h) => {
      h.view.set('week');
      h.labels.set({ weekNumber: (week) => `Sem ${week}` });
    });

    expect(q('.andes-event-calendar__week-chip')?.textContent?.trim()).toBe(
      'Sem 11',
    );
  });

  it('heads each column with the weekday over the date number', async () => {
    const { qa } = await setup((h) => h.view.set('week'));
    const heads = qa('.andes-event-calendar__column-head');

    expect(
      heads.map(
        (head) =>
          head.querySelector('.andes-event-calendar__weekday-name')
            ?.textContent,
      ),
    ).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(
      heads.map((head) =>
        head
          .querySelector('.andes-event-calendar__date-number')
          ?.textContent?.trim(),
      ),
    ).toEqual(['9', '10', '11', '12', '13', '14', '15']);
    expect(must(heads[2]).hasAttribute('data-today')).toBe(true);
    expect(must(heads[1]).hasAttribute('data-today')).toBe(false);
  });

  it('draws the list with the date number and the month and weekday beside each day', async () => {
    const { qa } = await setup((h) => h.view.set('agenda'));
    const days = qa('.andes-event-calendar__agenda-day');

    expect(
      must(days[0]).querySelector('.andes-event-calendar__agenda-number')
        ?.textContent,
    ).toBe('11');
    expect(
      must(days[0]).querySelector('.andes-event-calendar__agenda-short')
        ?.textContent,
    ).toBe('Mar Wed');
    expect(must(days[0]).hasAttribute('data-today')).toBe(true);
    expect(must(days[1]).hasAttribute('data-today')).toBe(false);
  });
});

describe('AndesEventCalendar "+N more" popover', () => {
  const crowded = (h: Host) => {
    h.events.set(
      Array.from({ length: 6 }, (_, index) => ({
        id: `e${index}`,
        title: `Event ${index}`,
        start: at(11, 8 + index),
        end: at(11, 9 + index),
      })),
    );
    h.maxEventsPerDay.set(2);
  };
  const list = () =>
    document.querySelector(
      '.andes-event-calendar__more-list',
    ) as HTMLElement | null;

  afterEach(() =>
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren()),
  );

  it('opens a popover with every event of the day and reports moreClick', async () => {
    const { host, fixture, cell } = await setup(crowded);
    (cell('2026-03-11').querySelector('[data-more]') as HTMLElement).click();
    await settle(fixture);

    expect(host.mores).toHaveLength(1);
    expect(host.view()).toBe('month');
    expect(list()).not.toBeNull();
    expect(
      list()?.querySelector('.andes-event-calendar__more-title')?.textContent,
    ).toContain('March 11, 2026');
    expect(list()?.querySelectorAll('[data-more-item]')).toHaveLength(6);
  });

  it('opens the details of an event picked from the popover', async () => {
    const { host, fixture, cell } = await setup(crowded);
    (cell('2026-03-11').querySelector('[data-more]') as HTMLElement).click();
    await settle(fixture);
    (list()?.querySelectorAll('[data-more-item]')[3] as HTMLElement).click();
    await settle(fixture);

    expect(host.clicks.map((click) => click.event.id)).toEqual(['e3']);
    expect(list()).toBeNull();
    expect(
      document.querySelector('.andes-event-calendar__detail-title')
        ?.textContent,
    ).toContain('Event 3');
  });

  it('opens the day from the popover', async () => {
    const { host, fixture, cell } = await setup(crowded);
    (cell('2026-03-11').querySelector('[data-more]') as HTMLElement).click();
    await settle(fixture);
    (
      list()?.querySelector(
        '.andes-event-calendar__detail-actions button',
      ) as HTMLElement
    ).click();
    await settle(fixture);

    expect(host.view()).toBe('day');
    expect(keyOf(host.date())).toBe('2026-03-11');
    expect(list()).toBeNull();
  });
});

describe('AndesEventCalendar year layouts', () => {
  it('draws twelve small months by default', async () => {
    const { qa } = await setup((h) => h.view.set('year'));

    expect(qa('.andes-event-calendar__mini')).toHaveLength(12);
    expect(qa('.andes-event-calendar__month')).toHaveLength(0);
  });

  it('stacks twelve full months, each with its title and week numbers', async () => {
    const { qa, q, cell } = await setup((h) => {
      h.view.set('year');
      h.yearLayout.set('stacked');
    });

    expect(
      qa('.andes-event-calendar__stack-title').map((t) => t.textContent),
    ).toEqual([
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]);
    expect(qa('.andes-event-calendar__month--stacked')).toHaveLength(12);
    expect(q('.andes-event-calendar__mini')).toBeNull();
    expect(
      q(
        '.andes-event-calendar__month--stacked .andes-event-calendar__week-chip',
      )?.textContent?.trim(),
    ).toBe('W 1');
    // A day belongs to one month: the days outside a month are blank cells.
    expect(qa('[data-cell][data-start="2026-03-11"]')).toHaveLength(1);
    expect(cell('2026-03-11').getAttribute('aria-current')).toBe('date');
    expect(qa('[data-cell][tabindex="0"]')).toHaveLength(1);
  });

  it('runs the weeks of the year on in one grid, naming each first of the month', async () => {
    const { qa, q } = await setup((h) => {
      h.view.set('year');
      h.yearLayout.set('continuous');
    });

    expect(qa('.andes-event-calendar__month--continuous')).toHaveLength(1);
    expect(q('.andes-event-calendar__continuous')).not.toBeNull();
    expect(
      qa('[data-month-start]').map((d) =>
        d.textContent?.replace(/\s+/g, ' ').trim(),
      ),
    ).toEqual([
      'Jan 1',
      'Feb 1',
      'Mar 1',
      'Apr 1',
      'May 1',
      'Jun 1',
      'Jul 1',
      'Aug 1',
      'Sep 1',
      'Oct 1',
      'Nov 1',
      'Dec 1',
    ]);
    expect(q('[data-start="2026-02-01"]')?.hasAttribute('data-odd')).toBe(true);
    expect(q('[data-start="2026-03-01"]')?.hasAttribute('data-odd')).toBe(
      false,
    );
  });

  it('hides the week numbers of the stacked year with showWeekNumbers', async () => {
    const { q } = await setup((h) => {
      h.view.set('year');
      h.yearLayout.set('stacked');
      h.showWeekNumbers.set(false);
    });

    expect(q('.andes-event-calendar__week-chip')).toBeNull();
  });
});

describe('AndesEventCalendar spacing, "+N" tab, list days and bands', () => {
  afterEach(() =>
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren()),
  );

  const crowd = (count: number) => (h: Host) => {
    h.view.set('day');
    h.events.set(
      Array.from({ length: count }, (_, index) => ({
        id: `c${index}`,
        title: `Crowd ${index}`,
        start: at(11, 9, index),
        end: at(11, 12),
      })),
    );
  };

  it('leaves a margin around the blocks and the all-day bars, from the spacing token', async () => {
    const { q } = await setup((h) => h.view.set('week'));

    expect(q('.andes-event-calendar__blocks')).not.toBeNull();
    expect(css).toContain('--_gap-x: 0.25rem');
    expect(
      css.slice(css.indexOf('.andes-event-calendar__blocks {')).split('}')[0],
    ).toContain('inset-inline: var(--_gap-x)');
    expect(
      css
        .slice(css.indexOf('.andes-event-calendar__allday-cell {'))
        .split('}')[0],
    ).toContain('padding: var(--_gap-x)');
  });

  it('draws three overlapping events, and a "+N" tab for the rest instead of narrower blocks', async () => {
    const { qa, host, fixture } = await setup(crowd(5));

    expect(qa('[data-kind="block"]')).toHaveLength(3);
    const tabs = qa('.andes-event-calendar__more-tab');
    expect(tabs).toHaveLength(1);
    expect(must(tabs[0]).textContent?.trim()).toBe('+2');
    expect(must(tabs[0]).getAttribute('aria-label')).toBe('+2 more');

    must(tabs[0]).click();
    await settle(fixture);
    expect(host.mores).toHaveLength(1);
    expect(must(host.mores[0]).events).toHaveLength(2);
    expect(
      document.querySelectorAll(
        '.andes-event-calendar__more-list [data-more-item]',
      ),
    ).toHaveLength(2);
  });

  it('shows no tab for three or fewer overlapping events', async () => {
    const { qa } = await setup(crowd(3));

    expect(qa('[data-kind="block"]')).toHaveLength(3);
    expect(qa('.andes-event-calendar__more-tab')).toHaveLength(0);
  });

  const listTimes = (qa: (s: string) => HTMLElement[]) =>
    Object.fromEntries(
      qa('.andes-event-calendar__agenda-day').map((day) => [
        day.querySelector('.andes-event-calendar__agenda-number')?.textContent,
        Array.from(day.querySelectorAll('.andes-event-calendar__item')).map(
          (row) => [
            row
              .querySelector('.andes-event-calendar__title-text')
              ?.textContent?.trim(),
            plain(
              row
                .querySelector('.andes-event-calendar__time')
                ?.textContent?.trim(),
            ),
          ],
        ),
      ]),
    );

  it('lists a multi-day event once per day: start time, then "All day", then "until" the end', async () => {
    const { qa } = await setup((h) => {
      h.view.set('agenda');
      h.events.set([
        {
          id: 'trip',
          title: 'Trip',
          start: at(16, 22),
          end: at(18, 2),
        },
        { id: 'night', title: 'Night', start: at(20, 22), end: at(21, 2) },
        { id: 'one', title: 'One day', start: at(12, 15), end: at(12, 16) },
        {
          id: 'all',
          title: 'Holiday',
          start: at(13),
          end: at(15),
          allDay: true,
        },
      ]);
    });
    const days = listTimes(qa);

    expect(days['16']).toEqual([['Trip', '10:00 PM']]);
    expect(days['17']).toEqual([['Trip', 'All day']]);
    expect(days['18']).toEqual([['Trip', 'until 2:00 AM']]);
    expect(days['20']).toEqual([['Night', '10:00 PM']]);
    expect(days['21']).toEqual([['Night', 'until 2:00 AM']]);
    expect(days['12'][0][1]).toMatch(/^3:00.*4:00 PM$/);
    expect(days['13']).toEqual([['Holiday', 'All day']]);
    expect(days['14']).toEqual([['Holiday', 'All day']]);
    expect(Object.keys(days)).not.toContain('15');
  });

  it('never writes a date in the time column, and keeps every row to one line with the full text in a title', async () => {
    const { qa } = await setup((h) => h.view.set('agenda'));
    const times = qa('.andes-event-calendar__item .andes-event-calendar__time');

    expect(times.length).toBeGreaterThan(5);
    for (const time of times) {
      expect(time.textContent).not.toMatch(/20\d\d|Mar /);
      const style = getComputedStyle(time);
      expect(style.overflow).toBe('hidden');
      expect(style.whiteSpace).toBe('nowrap');
      expect(style.textOverflow).toBe('ellipsis');
      expect(time.getAttribute('title')).toBe(time.textContent?.trim());
    }
    for (const title of qa(
      '.andes-event-calendar__item .andes-event-calendar__title-text',
    )) {
      expect(getComputedStyle(title).overflow).toBe('hidden');
      expect(title.getAttribute('title')).toBeTruthy();
    }
  });

  const corners = (qa: (s: string) => HTMLElement[], key: string) =>
    ['ts', 'te', 'bs', 'be']
      .filter((corner) =>
        qa(
          `.andes-event-calendar__mini-day[data-start="${key}"]`,
        )[0]?.hasAttribute(`data-band-${corner}`),
      )
      .join(' ');

  const year = (h: Host) => {
    h.view.set('year');
    h.events.set([]);
  };

  it('paints the weekends of a month as one block, rounded on its outline only', async () => {
    const { qa } = await setup(year);

    // January 2026, weeks from Monday: the weekends are 3-4, 10-11, 17-18, 24-25 and 31 alone.
    expect(corners(qa, '2026-01-03')).toBe('ts');
    expect(corners(qa, '2026-01-04')).toBe('te');
    expect(corners(qa, '2026-01-10')).toBe('');
    expect(corners(qa, '2026-01-11')).toBe('');
    expect(corners(qa, '2026-01-17')).toBe('');
    expect(corners(qa, '2026-01-24')).toBe('');
    expect(corners(qa, '2026-01-25')).toBe('be');
    // The 31st has no Sunday after it in the month, and the weekend above it joins it.
    expect(corners(qa, '2026-01-31')).toBe('bs be');
  });

  it('gives a holiday on its own four rounded corners', async () => {
    const { qa } = await setup((h) => {
      year(h);
      h.holidays.set(['2026-03-11']);
    });

    expect(corners(qa, '2026-03-11')).toBe('ts te bs be');
  });

  it('joins a holiday to the weekend that follows it, in one shape', async () => {
    const { qa } = await setup((h) => {
      year(h);
      h.holidays.set(['2026-03-13']);
    });

    // Friday 13 sticks out of the weekend block on its start side; the weekend keeps its column.
    expect(corners(qa, '2026-03-13')).toBe('ts bs');
    expect(corners(qa, '2026-03-14')).toBe('');
    expect(corners(qa, '2026-03-15')).toBe('');
  });

  it('rounds the logical corners of the band, so right-to-left follows the reading direction', () => {
    const rule = (name: string) =>
      css.slice(css.indexOf(`mini-day[${name}]::before {`)).split('}')[0];

    expect(rule('data-band-ts')).toContain('border-start-start-radius');
    expect(rule('data-band-te')).toContain('border-start-end-radius');
    expect(rule('data-band-bs')).toContain('border-end-start-radius');
    expect(rule('data-band-be')).toContain('border-end-end-radius');
    expect(css).not.toMatch(/mini-day[^{]*border-(top|bottom)-(left|right)/);
    expect(rule('data-band-ts')).toContain('var(--_band-radius)');
    expect(css).toContain('--_band-radius: 0.25rem');
  });
});

describe('AndesEventCalendar repeat icon and month rows alignment', () => {
  const centerY = (element: Element) => {
    const rect = element.getBoundingClientRect();
    return rect.top + rect.height / 2;
  };
  const repeating = (h: Host) =>
    h.events.set([
      {
        id: 'r',
        title: 'Team standup',
        start: at(11, 9, 30),
        end: at(11, 10),
        recurrence: { freq: 'DAILY' },
      },
    ]);

  it('centers the repeat icon on the line of its text in the month, within half a pixel', async () => {
    const { qa } = await setup(repeating);
    const rows = qa('[data-kind="line"]');

    expect(rows.length).toBeGreaterThan(3);
    for (const row of rows) {
      const icon = row.querySelector(
        '.andes-event-calendar__repeat',
      ) as Element;
      const title = row.querySelector(
        '.andes-event-calendar__title-text',
      ) as Element;
      const dot = row.querySelector('.andes-event-calendar__dot') as Element;

      expect(getComputedStyle(icon).display).toBe('block');
      expect(Math.abs(centerY(icon) - centerY(title))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(centerY(dot) - centerY(title))).toBeLessThanOrEqual(0.5);
    }
  });

  it('starts every month row at the same place, in the first column and the others', async () => {
    const { qa } = await setup(repeating);
    const offsets = qa('[data-cell]')
      .map((cell) => {
        const row = cell.querySelector('[data-kind="line"]');
        return row
          ? row.getBoundingClientRect().left - cell.getBoundingClientRect().left
          : null;
      })
      .filter((offset): offset is number => offset !== null);

    expect(offsets.length).toBeGreaterThan(3);
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThanOrEqual(
      0.5,
    );
  });

  it('centers the repeat icon on the line of its text in the list', async () => {
    const { qa } = await setup((h) => {
      repeating(h);
      h.view.set('agenda');
    });
    const rows = qa('.andes-event-calendar__item');

    expect(rows.length).toBeGreaterThan(3);
    for (const row of rows) {
      const icon = row.querySelector(
        '.andes-event-calendar__repeat',
      ) as Element;
      const title = row.querySelector(
        '.andes-event-calendar__title-text',
      ) as Element;

      expect(Math.abs(centerY(icon) - centerY(title))).toBeLessThanOrEqual(0.5);
    }
  });
});

describe('AndesEventCalendar days view and sideways scroll', () => {
  const words = (calendar: HTMLElement) =>
    Array.from(calendar.querySelectorAll('andes-segmented [role="radio"]')).map(
      (option) => option.textContent?.trim(),
    );

  it('shows dayCount days from the date, and steps by them', async () => {
    const { qa, host, fixture, instance } = await setup((h) => {
      h.view.set('days');
      h.dayCount.set(3);
    });

    expect(qa('.andes-event-calendar__column-head')).toHaveLength(3);
    expect(
      qa('.andes-event-calendar__date-number').map((e) =>
        e.textContent?.trim(),
      ),
    ).toEqual(['11', '12', '13']);
    expect(host.ranges.at(-1)?.view).toBe('days');
    expect(keyOfDate(host.ranges.at(-1)?.end as Date)).toBe('2026-03-14');

    instance.next();
    await settle(fixture);
    expect(keyOf(host.date())).toBe('2026-03-14');
  });

  it('offers the few-days view in the switcher only with resources, named by its count', async () => {
    const plain = await setup();
    expect(words(plain.calendar)).not.toContain('2-Day');
    const withRooms = await setup((h) => h.resources.set(ROOMS));

    expect(words(withRooms.calendar)).toEqual([
      'Month',
      'Week',
      'Day',
      '2-Day',
      'List',
      'Year',
    ]);
    const custom = await setup((h) => {
      h.resources.set(ROOMS);
      h.dayCount.set(3);
      h.labels.set({ dayCount: (count) => `${count} días` });
    });
    expect(words(custom.calendar)).toContain('3 días');
  });

  it('holds the days of each resource under its name in the few-days view', async () => {
    const { qa } = await setup((h) => {
      h.view.set('days');
      h.resources.set(ROOMS);
    });

    expect(
      qa('.andes-event-calendar__resource-head').map((head) =>
        head.style.getPropertyValue('--span'),
      ),
    ).toEqual(['2', '2']);
    expect(qa('.andes-event-calendar__column-head')).toHaveLength(4);
  });

  it('keeps the heads and the hour column in place while the grid scrolls', () => {
    const rule = (selector: string) =>
      css.slice(css.indexOf(selector)).split('}')[0];

    expect(rule('.andes-event-calendar__header {')).toContain(
      'position: sticky',
    );
    expect(rule('.andes-event-calendar__gutter,')).toContain(
      'position: sticky',
    );
    expect(rule('.andes-event-calendar__gutter,')).toContain(
      'inset-inline-start: 0',
    );
    expect(css).toContain('minmax(var(--_col), 1fr)');
    expect(css).toContain('--_col: var(--_col-min)');
    expect(css).toContain('--andes-event-calendar-column-min-width, 7.5rem');
    expect(rule('.andes-event-calendar__scroll {')).toContain('overflow: auto');
  });

  it('draws the heads inside the scrolling box, so they move sideways with the columns', async () => {
    const { q } = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });
    const scroll = q('[data-scroll]') as HTMLElement;

    expect(
      scroll.querySelector('.andes-event-calendar__header'),
    ).not.toBeNull();
    expect(scroll.querySelector('.andes-event-calendar__body')).not.toBeNull();
  });
});

describe('AndesEventCalendar air above the events of a day', () => {
  it('leaves at least 4px between the day number and the first event, today or not', () => {
    // The row of the number is 4px of padding, the 24px chip and 6px of air: the same on every day.
    const head = must(
      css.slice(css.indexOf('--_head: ')).split(';')[0],
    ).replace('--_head: ', '');
    const rem = parseFloat(head);

    expect(head.endsWith('rem')).toBe(true);
    // 4px above, the 24px chip, and at least 4px below it.
    expect(rem - 1.5 - 0.25).toBeGreaterThanOrEqual(0.25);
    expect(
      css.slice(css.indexOf('.andes-event-calendar__day-head {')).split('}')[0],
    ).toContain('block-size: var(--_head)');
    // The chip is the same size today and on any other day.
    expect(
      css
        .slice(css.indexOf('.andes-event-calendar__day-number {'))
        .split('}')[0],
    ).toContain('block-size: 1.5rem');
    expect(
      css
        .slice(
          css.indexOf(
            '.andes-event-calendar__day[data-today] .andes-event-calendar__day-number {',
          ),
        )
        .split('}')[0],
    ).not.toMatch(/(block-size|min-inline-size|padding|margin)/);
  });
});

describe('AndesEventCalendar the line between resources', () => {
  const rules = (selector: string) =>
    css
      .split('}')
      .filter((rule) => rule.includes(selector))
      .join('}');

  it('is one line over the heads and the grid, never a border of each cell', () => {
    // No cell paints a border of its own at the start of a resource.
    expect(rules('[data-group-start]')).not.toMatch(/border/);
    expect(rules('.andes-event-calendar__resource-head {')).not.toMatch(
      /border-inline-start:\s*[2-9]px/,
    );
    expect(css).not.toMatch(/\[data-group-start\][^{]*\{[^}]*border/);
    // The line is a tile repeated from the second resource, in the header and under the events.
    expect(css).toContain('.andes-event-calendar__header::after');
    expect(css).toContain('.andes-event-calendar__layer::before');
    expect(css).toContain('background-repeat: repeat-x');
    expect(css).toContain('linear-gradient(var(--_line-dir)');
    // 1px, and its direction follows the reading direction.
    expect(css).toContain('var(--_group-line) 0 1px');
    expect(css).toContain("[dir='rtl']) .andes-event-calendar__timegrid");
  });

  it('is drawn only when there are two resources or more, with their count', async () => {
    const one = await setup((h) => {
      h.view.set('day');
      h.resources.set([must(ROOMS[0])]);
    });
    expect(
      one.q('.andes-event-calendar__timegrid')?.hasAttribute('data-groups'),
    ).toBe(false);

    const many = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });
    const grid = many.q('.andes-event-calendar__timegrid') as HTMLElement;
    expect(grid.getAttribute('data-groups')).toBe('2');
    expect(grid.style.getPropertyValue('--groups')).toBe('2');
  });
});

describe('AndesEventCalendar narrow blocks', () => {
  const part = (query: string) => {
    const at = css.indexOf(query);
    return at < 0 ? '' : css.slice(at).split('\n}\n')[0];
  };

  it('never lets the repeat icon sit on the title of a one-line block', () => {
    const compact = part('@container (max-height: 2.75rem)');

    // In a row the icon is a static item after the title, which is the flexible one.
    expect(compact).toMatch(
      /\.andes-event-calendar__repeat \{[^}]*position: static/,
    );
    expect(compact).toContain('flex: 1 1 auto');
    expect(compact).toContain('text-overflow: ellipsis');
    expect(compact).toMatch(
      /data-recurring\][^{]*\{[^}]*padding-inline-end: 0/,
    );
    // The base icon takes no shrink and the title may.
    expect(
      must(part('.andes-event-calendar__repeat {')).split('}')[0],
    ).toContain('flex: none');
    expect(
      must(part('.andes-event-calendar__title-text {')).split('}')[0],
    ).toContain('min-inline-size: 0');
  });

  it('hides the icon under 72px, and leaves only a dot under 44px, with the name in the tooltip', async () => {
    expect(part('@container (max-width: 4.5rem)')).toMatch(
      /\.andes-event-calendar__repeat \{[^}]*display: none/,
    );
    const dot = part('@container (max-width: 2.75rem)');
    expect(dot).toContain('.andes-event-calendar__block-dot');
    expect(dot).toContain('display: block');
    expect(dot).toMatch(/title-text[^{]*\{[^}]*display: none/);

    const { qa } = await setup((h) => h.view.set('week'));
    const block = qa('[data-kind="block"]')[0];
    expect(
      must(block).querySelector('.andes-event-calendar__block-dot'),
    ).not.toBeNull();
    expect(must(block).getAttribute('title')).toBeTruthy();
  });

  it('tightens the padding of a narrow column, and takes no width from a block for the "+N" tab', () => {
    expect(part('@container (max-width: 9rem)')).toContain(
      'padding-inline: 0.25rem',
    );
    expect(css).not.toContain('.andes-event-calendar__blocks[data-tabs] {');
    expect(
      must(part('.andes-event-calendar__more-tab {')).split('}')[0],
    ).toContain('inset-inline-end: 0');
  });
});

describe('AndesEventCalendar the fixed hour column', () => {
  const rule = (selector: string) =>
    css.slice(css.indexOf(selector)).split('}')[0];

  it('is one column of one width in the heads, the all-day row, the hours and the layer', () => {
    // Every row of the grid starts with the same variable, never a width of its own.
    for (const selector of [
      '.andes-event-calendar__head-row,',
      '.andes-event-calendar__layer {',
    ]) {
      expect(rule(selector)).toContain('grid-template-columns: var(--_gutter)');
    }
    expect(rule('.andes-event-calendar__allday,')).toContain('var(--_gutter)');
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(
      /(^|\n)\.andes-event-calendar__(gutter|hour)[^{]*\{[^}]*(inline-size|width):/,
    );
  });

  it('is opaque over its whole box and over everything that scrolls under it', () => {
    const gutter = rule('.andes-event-calendar__gutter,');

    expect(gutter).toContain('position: sticky');
    expect(gutter).toContain('background: var(--andes-color-background)');
    expect(gutter).toContain('z-index: 40');
    // Above the blocks (1 to 4), the tab (30) and the line of the time now (0)...
    expect(rule('.andes-event-calendar__more-tab {')).toContain('z-index: 30');
    // ...and under the heads, which are opaque too.
    expect(rule('.andes-event-calendar__header {')).toContain('z-index: 50');
    expect(rule('.andes-event-calendar__header {')).toContain(
      'background: var(--andes-color-background)',
    );
    // Its end line is its own and follows the reading direction.
    expect(gutter).toContain('box-shadow: var(--_gutter-edge)');
    expect(css).toContain('--_gutter-edge: -1px 0 0 0 var(--_border)');
  });

  it('keeps the background of the all-day label over the whole height of its row', () => {
    const label = rule(
      '.andes-event-calendar__allday > .andes-event-calendar__gutter',
    );

    // Centered by flex inside a stretched cell, not by shrinking the cell around the text.
    expect(label).toContain('display: flex');
    expect(label).toContain('align-items: center');
    expect(label).not.toContain('align-self');
    expect(label).toContain('overflow-wrap: anywhere');
  });
});

describe('AndesEventCalendar one line for the time now', () => {
  const rule = (selector: string) =>
    css.slice(css.indexOf(selector)).split('}')[0];

  it('draws one line per column of today, with no part of it in any block', async () => {
    const { q, qa } = await setup((h) => {
      h.view.set('day');
      h.events.set([
        { id: 'now', title: 'Now', start: at(11, 10), end: at(11, 11) },
      ]);
    });
    const grid = q('.andes-event-calendar__timegrid') as HTMLElement;

    expect(qa('.andes-event-calendar__now')).toHaveLength(1);
    // 10:20 is 620 of 1440 minutes: the one fraction the line is placed from.
    expect(parseFloat(grid.style.getPropertyValue('--now'))).toBeCloseTo(
      620 / 1440,
      5,
    );
    expect(grid.style.getPropertyValue('--step')).toBe('30');
    // No block carries the line or a mark for it.
    for (const block of qa('[data-kind="block"]')) {
      expect(block.hasAttribute('data-now')).toBe(false);
      expect(block.style.getPropertyValue('--b-start')).toBe('');
    }
    expect(css).not.toContain('[data-now]');
    expect(css).not.toContain('--_seg-y');
    expect(css).not.toContain('--b-start');
  });

  it('draws one line per resource in the week, each across its own column of today', async () => {
    const { qa } = await setup((h) => {
      h.view.set('week');
      h.resources.set(ROOMS);
    });

    expect(qa('.andes-event-calendar__now')).toHaveLength(2);
  });

  it('is 2px, centered on its y, rounded to a pixel, over the fill of the blocks and under their text, with no blend', () => {
    const point = rule('.andes-event-calendar__now {');
    const line = rule('.andes-event-calendar__now::after');

    // The element is a point: it has no stacking context of its own (no z-index, no transform).
    expect(point).toContain('block-size: 0');
    expect(point).toContain(
      'inset-block-start: round(calc(var(--now, 0) * 100%), 1px)',
    );
    expect(point).toContain('pointer-events: none');
    expect(point).not.toMatch(/z-index|transform|mix-blend-mode/);
    // Its line is 2px, centered on that y, over the fill of the blocks (level 0) and under their text.
    expect(line).toContain('block-size: 2px');
    expect(line).toContain('inset-block-start: -1px');
    expect(line).toContain('z-index: 2');
    expect(css).not.toContain('mix-blend-mode');
    // The tab, the hour column and the heads stay over it.
    expect(rule('.andes-event-calendar__more-tab {')).toContain('z-index: 30');
  });

  it('orders the layers of a column: fill 0, line 2, text 3, "+N" 30, hours 40, dot 45, heads 50', () => {
    const block = must(rule('.andes-event-calendar__block {')).replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const body = rule('.andes-event-calendar__block-body {');

    // The block is no stacking context: no z-index, containment, transform or isolation of its own.
    expect(block).not.toMatch(
      /z-index|container-type|isolation|will-change|opacity:/,
    );
    expect(body).toContain('z-index: 3');
    expect(body).toContain('container-type: size');
    expect(rule('.andes-event-calendar__now::after')).toContain('z-index: 2');
    expect(rule('.andes-event-calendar__now::before')).toContain('z-index: 45');
    expect(rule('.andes-event-calendar__more-tab {')).toContain('z-index: 30');
    expect(rule('.andes-event-calendar__header {')).toContain('z-index: 50');
    expect(rule('.andes-event-calendar__gutter,')).toContain('z-index: 40');
  });

  it('has its dot in the same element: 12px, centered on the edge of the column and on the line, sticky, over the hour column', () => {
    const dot = rule('.andes-event-calendar__now::before');

    expect(dot).toContain('inline-size: 12px');
    expect(dot).toContain('block-size: 12px');
    // 12px tall: 6px above the point puts its middle on the middle of the 2px line.
    expect(dot).toContain('margin-block: -6px 0');
    expect(dot).toContain('position: sticky');
    expect(dot).toContain('z-index: 4');
    expect(dot).toContain('inset-inline-start: calc(var(--_gutter) - 6px)');
    expect(dot).toContain('margin-inline-start: -6px');
    expect(dot).toContain('z-index: 45');
  });
});

describe('AndesEventCalendar eventTemplate: the room it has', () => {
  const own = (qa: (s: string) => HTMLElement[], title: string) =>
    qa('[data-test="own"]').find((e) =>
      e.textContent?.startsWith(`${title}|`),
    ) as HTMLElement;

  it('says a short block is compact, a tall one is not, and how tall it is', async () => {
    const { qa } = await setup((h) => {
      h.useEventTemplate.set(true);
      h.view.set('day');
      h.events.set([
        { id: 'a', title: 'Quarter', start: at(11, 9), end: at(11, 9, 15) },
        { id: 'b', title: 'Half', start: at(11, 10), end: at(11, 10, 30) },
        { id: 'c', title: 'Long', start: at(11, 13), end: at(11, 15) },
      ]);
    });

    expect(own(qa, 'Quarter').getAttribute('data-compact')).toBe('true');
    expect(own(qa, 'Half').getAttribute('data-compact')).toBe('true');
    expect(own(qa, 'Long').getAttribute('data-compact')).toBe('false');
    // 30 minutes of a 56px hour, less the air and the border; two hours of it.
    expect(Number(own(qa, 'Half').getAttribute('data-height'))).toBeLessThan(
      44,
    );
    expect(Number(own(qa, 'Long').getAttribute('data-height'))).toBeGreaterThan(
      100,
    );
  });

  it('says every line of the month is compact, with no height', async () => {
    const { qa } = await setup((h) => h.useEventTemplate.set(true));
    const lines = qa('[data-test="own"]');

    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line.getAttribute('data-compact')).toBe('true');
      expect(line.getAttribute('data-narrow')).toBe('false');
      expect(line.hasAttribute('data-height')).toBe(false);
    }
  });

  it('puts the template in a box that clips at the end and never grows past the event', async () => {
    const { qa } = await setup((h) => {
      h.useEventTemplate.set(true);
      h.view.set('day');
    });
    const box = qa('.andes-event-calendar__custom')[0];

    expect(box).not.toBeUndefined();
    const rule = css
      .slice(css.indexOf('.andes-event-calendar__custom {'))
      .split('}')[0];
    expect(rule).toContain('overflow: hidden');
    expect(rule).toContain('min-inline-size: 0');
    expect(rule).toContain('align-self: flex-start');
    expect(rule).not.toMatch(/align-items: center|align-self: center/);
    expect(
      css
        .slice(
          css.indexOf(
            '.andes-event-calendar__block .andes-event-calendar__custom {',
          ),
        )
        .split('}')[0],
    ).toContain('block-size: 100%');
    // In one line the template has the whole height: no padding of the default layout over it.
    expect(css).toMatch(
      /block-inner:has\(> \.andes-event-calendar__custom\) \{\s*padding-block: 0/,
    );
  });
});

describe('AndesEventCalendar one detail at a time', () => {
  const details = () =>
    Array.from(document.querySelectorAll('.andes-event-calendar__detail'));
  const title = () =>
    document
      .querySelector('.andes-event-calendar__detail-title')
      ?.textContent?.trim();
  const clean = () =>
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  const wait = async (fixture: ComponentFixture<unknown>) => {
    await vi.advanceTimersByTimeAsync(60);
    await settle(fixture);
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

  afterEach(clean);

  it('closes the open detail and opens the other, in one move, and keeps it open', async () => {
    const { fixture, eventEl } = await setup();
    eventEl('Design review').click();
    await settle(fixture);
    expect(title()).toBe('Design review');

    eventEl('Sprint planning').click();
    await settle(fixture);
    await wait(fixture);

    expect(details()).toHaveLength(1);
    expect(title()).toBe('Sprint planning');
  });

  it('closes the detail when its own event is clicked again, and does not reopen it', async () => {
    const { fixture, eventEl } = await setup();
    eventEl('Design review').click();
    await settle(fixture);
    eventEl('Design review').click();
    await settle(fixture);
    await wait(fixture);

    expect(details()).toHaveLength(0);

    eventEl('Design review').click();
    await settle(fixture);
    expect(title()).toBe('Design review');
  });

  it('swaps with the keyboard: Enter on one event, then on another', async () => {
    const { fixture, eventEl } = await setup();
    press(eventEl('Design review'), 'Enter');
    await settle(fixture);
    expect(title()).toBe('Design review');

    press(eventEl('Sprint planning'), 'Enter');
    await settle(fixture);
    await wait(fixture);

    expect(details()).toHaveLength(1);
    expect(title()).toBe('Sprint planning');
  });

  it('closes on Escape, on a click outside and on a click on an empty cell', async () => {
    const { fixture, eventEl, cell } = await setup();

    eventEl('Design review').click();
    await settle(fixture);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        bubbles: true,
      }),
    );
    await settle(fixture);
    await wait(fixture);
    expect(details()).toHaveLength(0);

    eventEl('Design review').click();
    await settle(fixture);
    document.body.click();
    await settle(fixture);
    await wait(fixture);
    expect(details()).toHaveLength(0);

    eventEl('Design review').click();
    await settle(fixture);
    cell('2026-03-20').click();
    await settle(fixture);
    await wait(fixture);
    expect(details()).toHaveLength(0);
  });

  it('opens an event picked from "+N more" and then swaps to another event of the grid', async () => {
    const { fixture, cell, eventEl } = await setup((h) => {
      h.events.set([
        ...Array.from({ length: 5 }, (_, index) => ({
          id: `e${index}`,
          title: `Event ${index}`,
          start: at(11, 8 + index),
          end: at(11, 9 + index),
        })),
        { id: 'other', title: 'Other', start: at(12, 9), end: at(12, 10) },
      ]);
      h.maxEventsPerDay.set(2);
    });
    (cell('2026-03-11').querySelector('[data-more]') as HTMLElement).click();
    await settle(fixture);
    expect(
      document.querySelectorAll('.andes-event-calendar__more-list'),
    ).toHaveLength(1);

    eventEl('Other').click();
    await settle(fixture);
    await wait(fixture);

    expect(
      document.querySelectorAll('.andes-event-calendar__more-list'),
    ).toHaveLength(0);
    expect(title()).toBe('Other');
  });
});

describe('AndesEventCalendar whole lines in a block', () => {
  it('gives the title the whole lines the height allows: three, two or one', () => {
    const at = (query: string) =>
      css.slice(css.indexOf(query)).split('\n}\n')[0];

    expect(
      css
        .slice(
          css.indexOf(
            '.andes-event-calendar__block .andes-event-calendar__title-text {',
          ),
        )
        .split('}')[0],
    ).toContain('-webkit-line-clamp: 3');
    expect(at('@container (max-height: 4.75rem)')).toContain(
      '-webkit-line-clamp: 2',
    );
    expect(at('@container (max-height: 3.625rem)')).toContain(
      '-webkit-line-clamp: 1',
    );
    // And under 44px, one line with an ellipsis (the compact rule comes after and wins).
    expect(css.indexOf('@container (max-height: 3.625rem)')).toBeLessThan(
      css.indexOf('@container (max-height: 2.75rem)'),
    );
  });
});

describe('AndesEventCalendar very short blocks', () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const tiny = () => {
    const at = bare.indexOf('@container (max-height: 1.25rem)');
    return at < 0 ? '' : bare.slice(at).split('\n}\n')[0];
  };
  // The first declaration of `property` written in rem.
  const rem = (source: string, property: string) =>
    Number(source.split(`${property}: `)[1]?.split('rem')[0]);

  it('writes a line that fits inside the border of the shortest block', () => {
    const block = bare.slice(bare.indexOf('.andes-event-calendar__block {'));
    const shortest = rem(block.split('}')[0] ?? '', 'min-block-size');
    const line = rem(bare, '--_tiny-line');

    // 1px of border above and below is 0.125rem.
    expect(line).toBeLessThanOrEqual(shortest - 0.125);
    expect(rem(bare, '--_tiny-text')).toBeLessThan(line);
    expect(tiny()).toMatch(
      /block-inner[^{]*\{[^}]*padding-block: 0;[^}]*font-size: var\(--_tiny-text\);[^}]*line-height: var\(--_tiny-line\)/,
    );
  });

  it('hands that line to the title, the time and the box of an eventTemplate', () => {
    const inherit = /\{[^}]*font-size: inherit;[^}]*line-height: inherit/;

    for (const part of ['title-text', 'time', 'custom']) {
      expect(tiny()).toContain(`.andes-event-calendar__${part}`);
    }
    expect(tiny()).toMatch(inherit);
    // Later than the line heights of the title and of the template, so it wins over them.
    const at = bare.indexOf('@container (max-height: 1.25rem)');
    expect(at).toBeGreaterThan(bare.lastIndexOf('line-height: 1.25;'));
    expect(at).toBeGreaterThan(bare.indexOf('line-height: 1.1;'));
  });

  it('keeps the whole name of a quarter hour, with and without a template', async () => {
    for (const custom of [false, true]) {
      const { q } = await setup((h) => {
        h.useEventTemplate.set(custom);
        h.view.set('day');
        h.events.set([
          { id: 'a', title: 'Quarter', start: at(11, 9), end: at(11, 9, 15) },
        ]);
      });
      const block = q('[data-kind="block"]') as HTMLElement;

      expect(nameOf(block)).toContain('Quarter');
      expect(nameOf(block)).toContain('9:15');
      expect(block.getAttribute('title')).toContain('Quarter');
      TestBed.resetTestingModule();
    }
  });
});

describe('AndesEventCalendar "+N" tab', () => {
  it('centers its count at any height', () => {
    const at = css.indexOf('.andes-event-calendar__more-tab {');
    const tab = css.slice(at).split('\n}\n')[0];

    expect(tab).toContain('align-items: center');
    expect(tab).toContain('justify-content: center');
    expect(tab).not.toContain('padding-block');
  });
});

describe('AndesEventCalendar accessible names', () => {
  it('names an event from what it draws, then its date and time', async () => {
    const { q } = await setup();
    const chip = q('[data-event]') as HTMLElement;

    expect(chip.hasAttribute('aria-label')).toBe(false);
    expect(
      chip.querySelector('.andes-event-calendar__sr')?.textContent,
    ).toContain('March');
  });

  it('names a day with its date inside the cell, so what it holds is part of the name', async () => {
    const { cell } = await setup();
    const day = cell('2026-03-11');

    expect(day.hasAttribute('aria-label')).toBe(false);
    expect(day.firstElementChild?.textContent?.trim()).toBe(
      'Wednesday, March 11, 2026, 2 events',
    );
  });

  it('puts the words of the week chip in its name', async () => {
    const { q } = await setup((h) => h.view.set('week'));

    expect(
      q('.andes-event-calendar__week-chip')?.getAttribute('aria-label'),
    ).toBe('W 11, Week 11');
  });

  it('gives every header of the grid text a screen reader reads', async () => {
    for (const view of ['month', 'week', 'year'] as const) {
      const { qa } = await setup((h) => h.view.set(view));

      for (const header of qa('[role="columnheader"], [role="rowheader"]')) {
        if (header.getAttribute('aria-hidden') === 'true') continue;
        const readable = header.cloneNode(true) as HTMLElement;
        readable
          .querySelectorAll('[aria-hidden="true"]')
          .forEach((hidden) => hidden.remove());
        expect(readable.textContent?.trim()).toBeTruthy();
      }
      TestBed.resetTestingModule();
    }
  });

  it('keeps every event of the time grid inside a row and a cell', async () => {
    for (const view of ['week', 'day'] as const) {
      const { qa } = await setup((h) => h.view.set(view));

      for (const chip of qa('[data-event]')) {
        expect(chip.closest('[role="gridcell"]')).not.toBeNull();
        expect(chip.closest('[role="row"]')).not.toBeNull();
      }
      TestBed.resetTestingModule();
    }
  });

  it('draws each month of the year as a grid under its title, not as the section', async () => {
    const { qa } = await setup((h) => h.view.set('year'));

    for (const month of qa('.andes-event-calendar__mini')) {
      expect(month.hasAttribute('role')).toBe(false);
      expect(month.querySelector('[role="grid"] h3')).toBeNull();
      expect(
        month.querySelector('[role="grid"]')?.getAttribute('aria-label'),
      ).toBeTruthy();
    }
  });
});

describe('AndesEventCalendar readable colors', () => {
  it('never fades text with opacity: not while loading, not outside the month', () => {
    expect(css).not.toContain('.andes-event-calendar__day-number {\n  opacity');
    expect(dataCss).not.toMatch(/\[data-loading\][^{]*\{[^}]*opacity/);
  });
});
