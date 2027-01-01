import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesEventCalendar } from './event-calendar';
import {
  DRAFT_EVENT_ID,
  draftEndShown,
  draftProblem,
  draftSetAllDay,
  draftSetEnd,
  draftSetStart,
  type AndesDraft,
} from './event-calendar-draft';
import type { AndesCalendarEvent } from './event-calendar-model';
import type {
  AndesEventCalendarCreate,
  AndesEventCalendarDraft,
} from './event-calendar-types';
import { nameOf } from '../../testing/accessible-text';
import { must } from '../../testing/must';

const at = (d: number, h = 0, m = 0) => new Date(2026, 2, d, h, m);

const timed: AndesDraft = {
  title: '',
  start: at(13, 9),
  end: at(13, 10, 30),
  allDay: false,
  color: null,
  resourceId: null,
  recurrence: null,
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

describe('draft helpers', () => {
  it('turns a timed draft into days and back to an hour', () => {
    const days = draftSetAllDay({ ...timed, end: at(15, 11) }, true);
    expect(days.start).toEqual(at(13));
    expect(days.end).toEqual(at(16));
    expect(draftEndShown(days)).toEqual(at(15));
    const back = draftSetAllDay(days, false);
    expect(back.end.getTime() - back.start.getTime()).toBe(3_600_000);
    expect(draftSetAllDay(timed, false)).toBe(timed);
  });

  it('moves the end with the start, keeping the length', () => {
    const moved = draftSetStart(timed, at(14, 15));
    expect(moved.start).toEqual(at(14, 15));
    expect(moved.end).toEqual(at(14, 16, 30));
  });

  it('stores the day after the last one for an all-day end', () => {
    const days = draftSetAllDay(timed, true);
    expect(draftSetEnd(days, at(16, 12)).end).toEqual(at(17));
    expect(draftSetEnd(timed, at(13, 12)).end).toEqual(at(13, 12));
  });

  it('asks for a title and an end after the start', () => {
    expect(draftProblem(timed)).toBe('title');
    expect(draftProblem({ ...timed, title: ' x ' })).toBeNull();
    expect(draftProblem({ ...timed, title: 'x', end: timed.start })).toBe(
      'end',
    );
  });
});

@Component({
  imports: [AndesEventCalendar],
  template: `
    <andes-event-calendar
      aria-label="Calendar"
      [events]="events()"
      view="week"
      [date]="date"
      [today]="today"
      locale="en-US"
      [weekStart]="1"
      [editable]="true"
      [createMode]="mode()"
      [minDate]="minDate()"
      (slotSelect)="selects.push($event)"
      (eventCreate)="creates.push($event)"
      (eventChange)="changes.push($event)"
      (draftChange)="drafts.push($event)"
      (draftDiscard)="discards = discards + 1"
    />
  `,
})
class Host {
  readonly events = signal<AndesCalendarEvent[]>([]);
  readonly mode = signal<'draft' | 'dialog'>('draft');
  readonly minDate = signal<Date | null>(null);
  readonly date = at(11);
  readonly today = at(11, 10, 20);
  readonly selects: unknown[] = [];
  readonly creates: AndesEventCalendarCreate[] = [];
  readonly changes: unknown[] = [];
  readonly drafts: (AndesEventCalendarDraft | null)[] = [];
  discards = 0;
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
  const draftEl = () =>
    root.querySelector<HTMLElement>(`[data-event="${DRAFT_EVENT_ID}"]`);
  const instance = must(fixture.debugElement.children[0]).componentInstance;
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    cell,
    draftEl,
    instance,
  };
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
const over = (element: Element) =>
  element.dispatchEvent(
    new MouseEvent('pointerover', {
      bubbles: true,
      clientX: 40,
      clientY: 40,
    }),
  );
const up = () =>
  document.body.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
const press = (element: Element, key: string, init: KeyboardEventInit = {}) =>
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );

describe('AndesEventCalendar draft', () => {
  afterEach(() => {
    document.body
      .querySelectorAll('.cdk-overlay-container')
      .forEach((element) => element.replaceChildren());
  });

  it('shows the range as a block while it is dragged, before the pointer is released', async () => {
    const { fixture, cell, draftEl, root } = await setup();

    down(cell('2026-03-13T09:00'));
    expect(draftEl()).toBeNull();
    over(cell('2026-03-13T10:00'));
    await settle(fixture);

    const preview = draftEl();
    expect(preview).not.toBeNull();
    expect(must(preview).hasAttribute('data-preview')).toBe(true);
    expect(root.querySelectorAll('[data-preview]')).toHaveLength(1);
    expect(must(preview).hasAttribute('data-refused')).toBe(false);
  });

  it('keeps the same block as the draft after release, and reports it', async () => {
    const { fixture, host, cell, draftEl } = await setup();

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up();
    await settle(fixture);

    const block = draftEl();
    expect(block).not.toBeNull();
    expect(must(block).hasAttribute('data-preview')).toBe(false);
    expect(must(block).hasAttribute('data-draft')).toBe(true);
    expect(nameOf(block)).toContain('New event');
    expect(host.selects).toHaveLength(1);
    expect(host.drafts.at(-1)?.start).toEqual(at(13, 9));
    expect(host.drafts.at(-1)?.end).toEqual(at(13, 10, 30));
    expect(host.creates).toHaveLength(0);
  });

  it('opens the dialog, with no draft, in dialog mode', async () => {
    const { fixture, cell, draftEl } = await setup((h) => h.mode.set('dialog'));

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up();
    await settle(fixture);

    expect(draftEl()).toBeNull();
    expect(
      document.querySelector('andes-event-calendar-editor'),
    ).not.toBeNull();
  });

  it('discards the draft with Escape and says so', async () => {
    const { fixture, host, cell, draftEl } = await setup();

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up();
    await settle(fixture);
    press(must(draftEl()), 'Escape');
    await settle(fixture);

    expect(draftEl()).toBeNull();
    expect(host.discards).toBe(1);
    expect(host.drafts.at(-1)).toBeNull();
  });

  it('moves and resizes the draft from the keyboard without an eventChange', async () => {
    const { fixture, host, cell, draftEl } = await setup();

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up();
    await settle(fixture);
    press(must(draftEl()), 'ArrowDown', { altKey: true });
    await settle(fixture);
    expect(host.drafts.at(-1)?.start).toEqual(at(13, 9, 30));

    press(must(draftEl()), 'ArrowDown', { altKey: true, shiftKey: true });
    await settle(fixture);
    expect(host.drafts.at(-1)?.end).toEqual(at(13, 11, 30));
    expect(host.changes).toHaveLength(0);
  });

  it('refuses a draft moved before minDate', async () => {
    const { fixture, host, cell, draftEl } = await setup((h) =>
      h.minDate.set(at(13)),
    );

    down(cell('2026-03-13T00:30'));
    over(cell('2026-03-13T01:00'));
    up();
    await settle(fixture);
    const before = host.drafts.at(-1);
    press(must(draftEl()), 'ArrowLeft', { altKey: true });
    await settle(fixture);

    expect(host.drafts.at(-1)).toBe(before);
  });

  it('is gone with clearDraft(), once', async () => {
    const { fixture, host, cell, draftEl, instance } = await setup();

    down(cell('2026-03-13T09:00'));
    over(cell('2026-03-13T10:00'));
    up();
    await settle(fixture);
    (instance as AndesEventCalendar).clearDraft();
    (instance as AndesEventCalendar).clearDraft();
    await settle(fixture);

    expect(draftEl()).toBeNull();
    expect(host.drafts.filter((value) => value === null)).toHaveLength(1);
    expect(host.discards).toBe(0);
  });

  it('makes a draft at the next free hour with addEvent()', async () => {
    const { fixture, host, draftEl, instance } = await setup();

    (instance as AndesEventCalendar).addEvent();
    await settle(fixture);

    expect(draftEl()).not.toBeNull();
    expect(host.drafts.at(-1)?.start).toEqual(at(11, 11));
  });

  const crowd = (): AndesCalendarEvent[] =>
    ['a', 'b', 'c', 'd'].map((id) => ({
      id,
      title: `Busy ${id}`,
      start: at(11, 10),
      end: at(11, 12),
    }));

  it('draws the draft over a crowded slot and never counts it in a "+N" tab', async () => {
    const { fixture, host, root, cell, draftEl } = await setup((h) =>
      h.events.set(crowd()),
    );
    const tab = () =>
      root.querySelector<HTMLElement>('.andes-event-calendar__more-tab')
        ?.textContent;
    const before = tab();
    expect(before).toBeTruthy();

    down(cell('2026-03-11T10:00'));
    over(cell('2026-03-11T11:00'));
    await settle(fixture);
    expect(draftEl()?.hasAttribute('data-preview')).toBe(true);
    expect(tab()).toBe(before);

    up();
    await settle(fixture);
    await vi.advanceTimersByTimeAsync(80);
    await settle(fixture);

    const block = draftEl();
    expect(block).not.toBeNull();
    expect(must(block).getAttribute('data-stacked')).toBeNull();
    expect(tab()).toBe(before);
    expect(host.drafts.at(-1)).not.toBeNull();
    expect(
      document.querySelector('.andes-event-calendar__quick'),
    ).not.toBeNull();
  });

  it('puts the Add event draft on the first free hour, with its popover', async () => {
    const { fixture, draftEl, instance } = await setup((h) =>
      h.events.set([
        { id: 'x', title: 'Busy', start: at(11, 11), end: at(11, 12, 30) },
      ]),
    );

    (instance as AndesEventCalendar).addEvent();
    await settle(fixture);
    await vi.advanceTimersByTimeAsync(80);
    await settle(fixture);

    expect(draftEl()).not.toBeNull();
    expect(nameOf(draftEl())).toContain('1:00 PM');
    expect(
      document.querySelector('.andes-event-calendar__quick'),
    ).not.toBeNull();
  });
});
