import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesCalendar, type AndesCalendarMark } from './calendar';
import { toDateKey } from '../date-utils';

const d = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day);

@Component({
  imports: [AndesCalendar],
  template: `<andes-calendar
    [navigator]="navigator()"
    [showToday]="showToday()"
    [todayLabel]="todayLabel()"
    [marks]="marks()"
    [markedLabel]="markedLabel()"
    [(date)]="date"
    [weekStartsOn]="1"
    locale="en-US"
  />`,
})
class Host {
  readonly navigator = signal(true);
  readonly showToday = signal<boolean | undefined>(undefined);
  readonly todayLabel = signal('Today');
  readonly marks = signal<readonly AndesCalendarMark[]>([]);
  readonly markedLabel = signal('has events');
  readonly date = signal<Date | null>(d(2026, 3, 11));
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
  return { fixture, host: fixture.componentInstance, root };
}

describe('AndesCalendar: navigator mode', () => {
  it('adds the navigator class and draws the library buttons at their default size', async () => {
    const { root } = await setup();

    expect(root.querySelector('.andes-calendar--navigator')).not.toBeNull();
    for (const slot of [
      'calendar-previous',
      'calendar-next',
      'calendar-today',
    ]) {
      const button = root.querySelector(`andes-button[data-slot="${slot}"]`);

      expect(button).not.toBeNull();
      expect(
        button?.querySelector('button')?.getAttribute('data-size'),
      ).not.toBe('sm');
    }
  });

  it('names the arrows and drops the year arrows', async () => {
    const { root } = await setup();

    expect(
      root
        .querySelector('[data-slot="calendar-previous"] button')
        ?.getAttribute('aria-label'),
    ).toBe('Previous month');
    expect(
      root.querySelector('[data-slot="calendar-previous-year"]'),
    ).toBeNull();
  });

  it('keeps the compact picker look when off', async () => {
    const { root } = await setup((h) => h.navigator.set(false));

    expect(root.querySelector('.andes-calendar--navigator')).toBeNull();
    expect(
      root.querySelector('button[data-slot="calendar-previous"]'),
    ).not.toBeNull();
    expect(root.querySelector('[data-slot="calendar-today"]')).toBeNull();
  });

  it('moves with the arrows', async () => {
    const { fixture, root } = await setup();

    (
      root.querySelector('[data-slot="calendar-next"] button') as HTMLElement
    ).click();
    await settle(fixture);

    expect(
      root.querySelector('[data-slot="calendar-caption"]')?.textContent,
    ).toContain('April 2026');
  });
});

describe('AndesCalendar: today button', () => {
  it('is on in navigator mode, off in the picker, and showToday overrides both', async () => {
    const on = await setup();
    expect(
      on.root.querySelector('[data-slot="calendar-today"]'),
    ).not.toBeNull();

    const off = await setup((h) => h.showToday.set(false));
    expect(off.root.querySelector('[data-slot="calendar-today"]')).toBeNull();

    const picker = await setup((h) => {
      h.navigator.set(false);
      h.showToday.set(true);
    });
    expect(
      picker.root.querySelector('[data-slot="calendar-today"]'),
    ).not.toBeNull();
  });

  it('reads todayLabel', async () => {
    const { root } = await setup((h) => h.todayLabel.set('Hoy'));

    expect(
      root.querySelector('[data-slot="calendar-today"]')?.textContent?.trim(),
    ).toBe('Hoy');
  });

  it('shows the month of today and selects it, writing it to date', async () => {
    const { fixture, host, root } = await setup();

    (
      root.querySelector('[data-slot="calendar-today"] button') as HTMLElement
    ).click();
    await settle(fixture);

    const now = new Date();
    expect(toDateKey(host.date() as Date)).toBe(toDateKey(now));
    expect(
      root
        .querySelector(`[data-date="${toDateKey(now)}"]`)
        ?.getAttribute('data-selected'),
    ).toBe('true');
  });
});

describe('AndesCalendar: marks', () => {
  const marked = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('[data-marked]')).map((cell) =>
      cell.getAttribute('data-date'),
    );

  it('marks no day by default', async () => {
    const { root } = await setup();

    expect(marked(root)).toEqual([]);
  });

  it('marks the days given, as dates or with a count, and names them', async () => {
    const { root } = await setup((h) =>
      h.marks.set([d(2026, 3, 4), { date: d(2026, 3, 12), count: 3 }]),
    );

    expect(marked(root)).toEqual(['2026-03-04', '2026-03-12']);
    expect(
      root
        .querySelector('[data-date="2026-03-04"]')
        ?.getAttribute('aria-label'),
    ).toContain('has events');
    expect(
      root
        .querySelector('[data-date="2026-03-12"]')
        ?.classList.contains('andes-calendar__day--marked-many'),
    ).toBe(true);
    expect(
      root
        .querySelector('[data-date="2026-03-04"]')
        ?.classList.contains('andes-calendar__day--marked-many'),
    ).toBe(false);
  });

  it('reads markedLabel', async () => {
    const { root } = await setup((h) => {
      h.marks.set([d(2026, 3, 4)]);
      h.markedLabel.set('tiene eventos');
    });

    expect(
      root
        .querySelector('[data-date="2026-03-04"]')
        ?.getAttribute('aria-label'),
    ).toContain('tiene eventos');
  });
});

@Component({
  imports: [AndesCalendar],
  template: `<andes-calendar [value]="value()" (valueChange)="veto()" />`,
})
class VetoHost {
  readonly value = signal(d(2026, 3, 11));

  /** The application refuses the pick and keeps another day. */
  veto(): void {
    this.value.set(d(2026, 3, 12));
  }
}

describe('AndesCalendar: a consumer that does not bind date', () => {
  it('keeps the day the application answers a pick with', async () => {
    const fixture = TestBed.createComponent(VetoHost);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;

    root.querySelector<HTMLButtonElement>('[data-date="2026-03-20"]')?.click();
    await settle(fixture);

    expect(
      root.querySelector('[aria-selected="true"]')?.getAttribute('data-date'),
    ).toBe('2026-03-12');
  });
});
