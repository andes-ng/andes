import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesCalendar } from '../calendar';
import { toDateKey } from '../date-utils';
import { AndesEventCalendar } from './event-calendar';
import type { AndesEventCalendarView } from './event-calendar-model';

/*
 * `andes-calendar` beside `andes-event-calendar`, one `date` field bound to both: the small
 * calendar is the navigator of the big one.
 */

@Component({
  imports: [AndesCalendar, AndesEventCalendar],
  template: `
    <andes-calendar
      [(date)]="date"
      [highlight]="
        view() === 'week'
          ? 'week'
          : view() === 'day'
            ? 'day'
            : view() === 'month'
              ? 'month'
              : null
      "
      [weekStartsOn]="1"
      locale="en-US"
    />
    <andes-event-calendar
      [(date)]="date"
      [(view)]="view"
      [weekStart]="1"
      [today]="today"
      locale="en-US"
      aria-label="Events"
    />
  `,
})
class Host {
  readonly today = new Date(2026, 2, 11, 10);
  readonly date = signal<Date | null>(new Date(2026, 2, 11));
  readonly view = signal<AndesEventCalendarView>('week');
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const navigator = root.querySelector('andes-calendar') as HTMLElement;
  const eventCalendar = root.querySelector(
    'andes-event-calendar',
  ) as HTMLElement;
  const instance = fixture.debugElement.query(By.directive(AndesEventCalendar))
    .componentInstance as AndesEventCalendar;
  const day = (label: string) =>
    Array.from(
      navigator.querySelectorAll<HTMLElement>('.andes-calendar__day'),
    ).find((element) =>
      element.getAttribute('aria-label')?.includes(label),
    ) as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    navigator,
    eventCalendar,
    instance,
    day,
  };
}

describe('andes-calendar as the navigator of andes-event-calendar', () => {
  it('shows the same day in both, and the week the event calendar shows', async () => {
    const { navigator, eventCalendar } = await setup();

    expect(
      navigator
        .querySelector('.andes-calendar__day--selected')
        ?.getAttribute('aria-label'),
    ).toContain('March 11, 2026');
    expect(
      eventCalendar.querySelector('.andes-event-calendar__heading')
        ?.textContent,
    ).toContain('March');
    expect(
      navigator.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(7);
  });

  it('moves the event calendar when a day is chosen in the navigator', async () => {
    const { fixture, host, day, eventCalendar } = await setup();

    day('March 25, 2026').click();
    await settle(fixture);

    expect(toDateKey(host.date() as Date)).toBe('2026-03-25');
    expect(
      eventCalendar.querySelector(
        '.andes-event-calendar__column-head[data-today]',
      ),
    ).toBeNull();
    expect(
      Array.from(
        eventCalendar.querySelectorAll('.andes-event-calendar__column-head'),
      ).map((h) => h.getAttribute('aria-label')),
    ).toContain('25 Wed');
  });

  it('moves the navigator, its month and its highlighted week, when the event calendar steps', async () => {
    const { fixture, instance, navigator } = await setup();

    instance.next();
    instance.next();
    instance.next();
    await settle(fixture);

    expect(
      navigator
        .querySelector('.andes-calendar__day--selected')
        ?.getAttribute('aria-label'),
    ).toContain('April 1, 2026');
    expect(navigator.textContent).toContain('April 2026');
    const marked = Array.from(
      navigator.querySelectorAll('.andes-calendar__day--highlight'),
    ).map((e) => e.getAttribute('aria-label'));
    expect(marked).toHaveLength(7);
    expect(marked[0]).toContain('March 30, 2026');
  });

  it('highlights the day, the month, or nothing, as the view changes', async () => {
    const { fixture, host, navigator } = await setup();

    host.view.set('day');
    await settle(fixture);
    expect(
      navigator.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(1);

    host.view.set('month');
    await settle(fixture);
    expect(
      navigator.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(31);

    host.view.set('year');
    await settle(fixture);
    expect(
      navigator.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(0);
  });
});
