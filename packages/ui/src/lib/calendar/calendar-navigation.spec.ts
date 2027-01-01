import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesCalendar } from './calendar';
import type { AndesCalendarMode } from './calendar';

@Component({
  imports: [AndesCalendar],
  template: `<andes-calendar
    navigator
    [mode]="mode()"
    [disabled]="disabled()"
    [(value)]="value"
  />`,
})
class Host {
  readonly calendar = viewChild.required(AndesCalendar);
  readonly mode = signal<AndesCalendarMode>('single');
  readonly disabled = signal(false);
  value: Date | null = null;
}

function render(mode: AndesCalendarMode = 'single', disabled = false) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.mode.set(mode);
  fixture.componentInstance.disabled.set(disabled);
  fixture.detectChanges();
  const calendar = fixture.componentInstance.calendar();
  const months: Date[] = [];
  calendar.monthChange.subscribe((month) => months.push(month));
  const today = () => {
    const button = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ].find((candidate) => candidate.textContent?.trim() === 'Today');
    button?.click();
    fixture.detectChanges();
  };
  return { fixture, calendar, months, today };
}

describe('AndesCalendar navigation', () => {
  it('moves to the month of a date and stays when it is already on screen', () => {
    const { calendar, months } = render();

    calendar.goTo(new Date(2001, 4, 20));
    calendar.goTo(new Date(2001, 4, 2));

    expect(months).toEqual([new Date(2001, 4, 1)]);
  });

  it('reports a change of grid once', () => {
    const { calendar } = render();
    const views: string[] = [];
    calendar.panelChange.subscribe((change) => views.push(change.view));

    calendar.setView('month');
    calendar.setView('month');

    expect(views).toEqual(['month']);
  });

  it('selects today from the button only in single mode', () => {
    const single = render();
    single.calendar.goTo(new Date(2001, 4, 20));
    single.today();
    expect(single.fixture.componentInstance.value).toBeInstanceOf(Date);

    const many = render('multiple');
    many.today();
    expect(many.fixture.componentInstance.value).toBeNull();
    expect(many.months).toEqual([]);
  });

  it('ignores the today button while disabled', () => {
    const { fixture, today } = render('single', true);

    today();

    expect(fixture.componentInstance.value).toBeNull();
  });
});
