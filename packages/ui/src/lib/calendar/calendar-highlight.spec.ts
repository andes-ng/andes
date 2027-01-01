import { readFileSync } from 'node:fs';

import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesCalendar, type AndesCalendarValue } from './calendar';
import {
  andesResolveHighlight,
  andesStepNavigatorDate,
  type AndesCalendarHighlight,
} from './calendar-highlight';
import { toDateKey } from '../date-utils';
import type { AndesWeekday } from '../date-utils';
import { must } from '../../testing/must';
import { plain } from '../../testing/resolve-literals';

const d = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day);

describe('andesResolveHighlight', () => {
  const key = (value: ReturnType<typeof andesResolveHighlight>) =>
    value ? [toDateKey(value.start), toDateKey(value.end)] : null;

  it('marks nothing without a highlight, or without a date for a keyword', () => {
    expect(andesResolveHighlight(null, d(2026, 3, 11), 1)).toBeNull();
    expect(andesResolveHighlight(undefined, d(2026, 3, 11), 1)).toBeNull();
    expect(andesResolveHighlight('week', null, 1)).toBeNull();
  });

  it('marks the day, its week from the first day given, or its month', () => {
    const date = d(2026, 3, 11);

    expect(
      key(andesResolveHighlight('day', new Date(2026, 2, 11, 15), 1)),
    ).toEqual(['2026-03-11', '2026-03-11']);
    expect(key(andesResolveHighlight('week', date, 1))).toEqual([
      '2026-03-09',
      '2026-03-15',
    ]);
    expect(key(andesResolveHighlight('week', date, 0))).toEqual([
      '2026-03-08',
      '2026-03-14',
    ]);
    expect(key(andesResolveHighlight('week', date, 3 as AndesWeekday))).toEqual(
      ['2026-03-11', '2026-03-17'],
    );
    expect(key(andesResolveHighlight('month', date, 1))).toEqual([
      '2026-03-01',
      '2026-03-31',
    ]);
    expect(key(andesResolveHighlight('month', d(2028, 2, 10), 1))).toEqual([
      '2028-02-01',
      '2028-02-29',
    ]);
  });

  it('marks a range as given, in order, and nothing for a range with no end', () => {
    const range: AndesCalendarHighlight = {
      start: d(2026, 3, 20),
      end: d(2026, 3, 12),
    };

    expect(key(andesResolveHighlight(range, null, 1))).toEqual([
      '2026-03-12',
      '2026-03-20',
    ]);
    expect(
      key(andesResolveHighlight({ start: d(2026, 3, 12), end: null }, null, 1)),
    ).toBeNull();
  });
});

describe('andesStepNavigatorDate', () => {
  it('steps a day, a week or a month, clamping month ends', () => {
    expect(toDateKey(andesStepNavigatorDate(d(2026, 3, 1), 'day', -1))).toBe(
      '2026-02-28',
    );
    expect(toDateKey(andesStepNavigatorDate(d(2026, 3, 11), 'week', 1))).toBe(
      '2026-03-18',
    );
    expect(toDateKey(andesStepNavigatorDate(d(2026, 1, 31), 'month', 1))).toBe(
      '2026-02-28',
    );
  });
});

@Component({
  imports: [AndesCalendar],
  template: `<andes-calendar
    [(date)]="date"
    [(value)]="value"
    [highlight]="highlight()"
    [weekStartsOn]="1"
    [mode]="mode()"
    locale="en-US"
    (monthChange)="months.push($event)"
  />`,
})
class Host {
  readonly date = signal<Date | null>(null);
  readonly value = signal<AndesCalendarValue>(null);
  readonly highlight = signal<AndesCalendarHighlight>(null);
  readonly mode = signal<'single' | 'range'>('single');
  readonly months: Date[] = [];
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
    root.querySelector(
      `[data-date="${key}"], [data-key="${key}"]`,
    ) as HTMLElement | null;
  const highlighted = () =>
    Array.from(root.querySelectorAll('.andes-calendar__day--highlight')).map(
      (element) =>
        element.getAttribute('data-date') ?? element.getAttribute('aria-label'),
    );
  return { fixture, host: fixture.componentInstance, root, cell, highlighted };
}

describe('AndesCalendar in navigator mode: date', () => {
  it('selects the day it is given, and opens on its month', async () => {
    const { root } = await setup((h) => h.date.set(d(2026, 7, 14)));

    expect(
      root.querySelector(
        '.andes-calendar__caption, [data-slot="calendar-caption"], .andes-calendar__title',
      )?.textContent,
    ).toContain('July 2026');
    const selected = root.querySelector('.andes-calendar__day--selected');
    expect(selected?.textContent?.trim()).toContain('14');
  });

  it('follows the date when it moves, to another month too', async () => {
    const { fixture, host, root } = await setup((h) =>
      h.date.set(d(2026, 3, 11)),
    );

    host.date.set(d(2026, 9, 2));
    await settle(fixture);

    expect(
      root.querySelector('.andes-calendar__day--selected')?.textContent,
    ).toContain('2');
    expect(root.textContent).toContain('September 2026');
    expect(toDateKey(host.value() as Date)).toBe('2026-09-02');
  });

  it('writes the day picked back into date, and into value', async () => {
    const { fixture, host, root } = await setup((h) =>
      h.date.set(d(2026, 3, 11)),
    );
    const days = Array.from(
      root.querySelectorAll<HTMLElement>('.andes-calendar__day'),
    );
    const target = days.find((day) =>
      day.getAttribute('aria-label')?.includes('March 18, 2026'),
    ) as HTMLElement;

    target.click();
    await settle(fixture);

    expect(toDateKey(host.date() as Date)).toBe('2026-03-18');
    expect(toDateKey(host.value() as Date)).toBe('2026-03-18');
  });

  it('does not touch a calendar that never uses it: value alone still works', async () => {
    const { fixture, host, root } = await setup();
    const days = Array.from(
      root.querySelectorAll<HTMLElement>('.andes-calendar__day'),
    );

    days.find((day) => !day.className.includes('outside'))?.click();
    await settle(fixture);
    const picked = host.value() as Date;
    expect(picked).toBeInstanceOf(Date);

    host.value.set(d(2026, 12, 25));
    await settle(fixture);

    expect(
      root.querySelector('.andes-calendar__day--selected')?.textContent,
    ).toContain('25');
    expect(root.textContent).toContain('December 2026');
  });

  it('leaves a range calendar alone', async () => {
    const { fixture, host } = await setup((h) => {
      h.mode.set('range');
      h.date.set(d(2026, 3, 11));
    });
    await settle(fixture);

    expect(host.value()).toBeNull();
  });
});

describe('AndesCalendar in navigator mode: highlight', () => {
  it('marks nothing by default', async () => {
    const { highlighted } = await setup((h) => h.date.set(d(2026, 3, 11)));

    expect(highlighted()).toEqual([]);
  });

  it('marks the week of the date', async () => {
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set('week');
    });
    const marked = Array.from(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    ).map((e) => e.getAttribute('aria-label'));

    expect(marked).toHaveLength(7);
    expect(marked[0]).toContain('March 9, 2026');
    expect(marked[6]).toContain('March 15, 2026');
    expect(
      root.querySelectorAll('.andes-calendar__day--highlight-start'),
    ).toHaveLength(1);
    expect(
      root.querySelectorAll('.andes-calendar__day--highlight-end'),
    ).toHaveLength(1);
  });

  it('marks the month, only the days shown of it', async () => {
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set('month');
    });

    expect(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(31);
  });

  const corners = (root: HTMLElement, label: string) =>
    ['ts', 'te', 'bs', 'be']
      .filter((corner) =>
        root
          .querySelector(`[aria-label*="${label}"]`)
          ?.classList.contains(`andes-calendar__day--band-${corner}`),
      )
      .join(' ');

  it('draws a range that crosses rows as one block, rounded only at its two true ends', async () => {
    // Weeks start on Monday: Thursday 5 to Sunday 15 is the end of one row and all of the next.
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set({ start: d(2026, 3, 5), end: d(2026, 3, 15) });
    });
    const cell = (label: string) =>
      root.querySelector(`[aria-label*="${label}"]`) as HTMLElement;

    // The first row reaches down into the second one where the two meet.
    expect(cell('March 5,').classList).toContain(
      'andes-calendar__day--band-down',
    );
    expect(cell('March 8,').classList).toContain(
      'andes-calendar__day--band-down',
    );
    expect(cell('March 12,').classList).toContain(
      'andes-calendar__day--band-up',
    );
    expect(cell('March 9,').classList).not.toContain(
      'andes-calendar__day--band-up',
    );
    // The start has its two start corners where nothing goes on above or below it.
    expect(corners(root, 'March 5,')).toBe('ts');
    // A row break is square: the end of the first row and the start of the second have no corner.
    expect(corners(root, 'March 8,')).toBe('');
    expect(corners(root, 'March 9,')).toBe('');
    expect(corners(root, 'March 10,')).toBe('');
    // The end is rounded at its outer side.
    expect(corners(root, 'March 15,')).toBe('be');
  });

  it('gives a day on its own four rounded corners and no reach', async () => {
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set({ start: d(2026, 3, 11), end: d(2026, 3, 11) });
    });
    const day = root.querySelector('[aria-label*="March 11,"]') as HTMLElement;

    expect(corners(root, 'March 11,')).toBe('ts te bs be');
    expect(day.className).not.toContain('band-up');
    expect(day.className).not.toContain('band-down');
  });

  it('joins the weeks of a month: only its first and last day are rounded', async () => {
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set('month');
    });

    // March 2026 starts on a Sunday: a Monday grid has it alone at the end of its row.
    expect(corners(root, 'March 1,')).toBe('ts');
    expect(corners(root, 'March 2,')).toBe('');
    expect(corners(root, 'March 15,')).toBe('');
    expect(corners(root, 'March 31,')).toBe('be');
    expect(corners(root, 'March 30,')).toBe('');
    expect(corners(root, 'March 17,')).toBe('');
  });

  it('fills the first and last day of a highlighted range like selected days', async () => {
    const { root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set({ start: d(2026, 3, 9), end: d(2026, 3, 12) });
    });

    expect(
      root.querySelector('[aria-label*="March 9, 2026"]')?.className,
    ).toContain('andes-calendar__day--highlight-start');
    expect(
      root.querySelector('[aria-label*="March 12, 2026"]')?.className,
    ).toContain('andes-calendar__day--highlight-end');
  });

  it('marks a range, and moves with the date', async () => {
    const { fixture, host, root } = await setup((h) => {
      h.date.set(d(2026, 3, 11));
      h.highlight.set({ start: d(2026, 3, 2), end: d(2026, 3, 4) });
    });

    expect(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(3);

    host.highlight.set('day');
    host.date.set(d(2026, 3, 20));
    await settle(fixture);

    const marked = Array.from(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    );
    expect(marked).toHaveLength(1);
    expect(must(marked[0]).getAttribute('aria-label')).toContain(
      'March 20, 2026',
    );
  });

  it('marks the selected day when no date is given', async () => {
    const { root } = await setup((h) => {
      h.value.set(d(2026, 3, 11));
      h.highlight.set('week');
    });

    expect(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(7);
  });
});

describe('AndesCalendar band corners', () => {
  const css = plain(
    readFileSync('packages/ui/src/lib/calendar/calendar.css', 'utf8'),
  );
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const bandRules = stripped
    .split('}')
    .filter((rule) =>
      /andes-calendar__day--band-(ts|te|bs|be)::before/.test(rule),
    );

  it('has one chip shape and one radius for chips and band ends, never a capsule or a circle', () => {
    expect(css).toContain(
      '--andes-calendar-chip-radius: var(--andes-radius-sm)',
    );
    expect(css).toContain(
      '--andes-calendar-band-radius: var(--andes-calendar-chip-radius)',
    );
    expect(bandRules).toHaveLength(4);
    for (const rule of bandRules) {
      expect(rule).toContain('var(--andes-calendar-band-radius)');
    }
    // The chips take the same variable, in the calendar and the navigator alike.
    expect(stripped).toMatch(
      /border: 1px solid transparent;\s*border-radius: var\(--andes-calendar-chip-radius\)/,
    );
    expect(stripped).not.toMatch(
      /andes-calendar--navigator[^{]*cell-text[^{]*\{[^}]*border-radius: 999px/,
    );
  });

  it('ends a highlight at the outer edge of its chip, and keeps the band as tall as a chip', () => {
    const base = css
      .slice(css.indexOf('.andes-calendar__day::before,'))
      .split('}')[0];

    expect(base).toContain('height: var(--andes-calendar-chip)');
    expect(css).toMatch(
      /andes-calendar__day--highlight-start::before \{\s*inset-inline-start: calc\(\s*50% - /,
    );
    expect(css).toMatch(
      /andes-calendar__day--highlight-end::before \{\s*inset-inline-end: calc\(\s*50% - /,
    );
  });

  it('leaves no stub of band beside a range boundary whose range goes on in another row', () => {
    expect(css).toMatch(
      /andes-calendar__day--no-band:not\(#_\)::before \{\s*background: none;/,
    );
  });
});

describe('AndesCalendar marks', () => {
  const css = plain(
    readFileSync('packages/ui/src/lib/calendar/calendar.css', 'utf8'),
  );
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (selector: string) =>
    stripped.slice(stripped.indexOf(selector)).split('}')[0];

  it('has one color variable for the dot, the accent, and the color of text on it on a filled chip', () => {
    expect(stripped).toContain(
      '--andes-calendar-mark-color: var(--andes-color-primary);',
    );
    const filled = rule(
      '.andes-calendar__day--selected,\n.andes-calendar__day--highlight-start',
    );

    expect(filled).toContain('.andes-calendar__day--highlight-end');
    expect(filled).toContain(
      '--andes-calendar-mark-color: var(--andes-color-primary-foreground)',
    );
    // The dot reads the variable in every mode: no rule paints it for one mode or one state alone.
    expect(rule('.andes-calendar__day--marked::after')).toContain(
      'background-color: var(--andes-calendar-mark-color)',
    );
    expect(stripped).not.toMatch(
      /marked[^{]*::after[^{]*\{[^}]*background-color: var\(--andes-color-primary(-foreground)?\)/,
    );
  });

  it('puts the dot inside the chip, the same distance from its bottom edge in every mode', () => {
    const dot = rule('.andes-calendar__day--marked::after');

    expect(dot).toContain(
      '(var(--andes-calendar-cell) - var(--andes-calendar-chip)) / 2',
    );
    expect(dot).toContain('var(--_andes-calendar-mark-gap)');
    expect(dot).toContain('inline-size: 0.3125rem');
    expect(stripped).toContain('--_andes-calendar-mark-gap: 0.1875rem');
    expect(
      rule('.andes-calendar--navigator {\n  --_andes-calendar-mark-gap'),
    ).toContain('0.25rem');
    // The number rises where the chip is 24px, to leave room for the dot.
    expect(stripped).toMatch(
      /marked > \.andes-calendar__cell-text \{\s*padding-block-end: 0\.375rem/,
    );
  });
});
