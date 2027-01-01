import { toDateKey } from '../date-utils';
import {
  addMinutes,
  atMinutes,
  compareOccurrences,
  dayKeysOf,
  andesDaysBetween,
  andesExpandOccurrences,
  andesGroupByDay,
  lastDayOf,
  andesLayoutColumn,
  andesLayoutRow,
  minutesOfDay,
  monthWeeks,
  movedEventTimes,
  parseSlotKey,
  andesRangeOfView,
  resolveEventTimes,
  slotKey,
  snapToSlot,
  spansDays,
  andesStepView,
  andesTitleOfView,
  type AndesCalendarEvent,
  type AndesCalendarOccurrence,
} from './event-calendar-model';
import { must } from '../../testing/must';

const at = (y: number, m: number, d: number, h = 0, min = 0) =>
  new Date(y, m - 1, d, h, min);

const event = (
  id: string,
  start: Date,
  end?: Date,
  extra: Partial<AndesCalendarEvent> = {},
): AndesCalendarEvent => ({ id, title: id, start, end, ...extra });

const occurrences = (
  events: AndesCalendarEvent[],
  from = at(2026, 3, 1),
  to = at(2026, 4, 1),
) => andesExpandOccurrences(events, from, to);

describe('dates', () => {
  it('counts calendar days, not 24-hour spans', () => {
    expect(andesDaysBetween(at(2026, 3, 7, 23), at(2026, 3, 8, 1))).toBe(1);
    expect(andesDaysBetween(at(2026, 3, 1), at(2026, 4, 1))).toBe(31);
    expect(andesDaysBetween(at(2026, 4, 1), at(2026, 3, 1))).toBe(-31);
  });

  it('finds minutes and moves by wall-clock minutes', () => {
    expect(minutesOfDay(at(2026, 3, 1, 9, 45))).toBe(585);
    expect(addMinutes(at(2026, 3, 1, 23, 30), 60).getDate()).toBe(2);
    expect(atMinutes(at(2026, 3, 1, 15), 90).getHours()).toBe(1);
  });

  it('snaps to a slot', () => {
    expect(snapToSlot(at(2026, 3, 1, 9, 44), 30).getMinutes()).toBe(30);
    expect(snapToSlot(at(2026, 3, 1, 9, 44), 30, 'round').getMinutes()).toBe(
      30,
    );
    expect(snapToSlot(at(2026, 3, 1, 9, 46), 30, 'round').getHours()).toBe(10);
    expect(snapToSlot(at(2026, 3, 1, 9, 1), 30, 'ceil').getMinutes()).toBe(30);
    expect(snapToSlot(at(2026, 3, 1, 23, 50), 30, 'ceil').getDate()).toBe(2);
  });

  it('names the last day an occurrence touches', () => {
    expect(toDateKey(lastDayOf(at(2026, 3, 1, 9), at(2026, 3, 1, 10)))).toBe(
      '2026-03-01',
    );
    expect(toDateKey(lastDayOf(at(2026, 3, 1, 22), at(2026, 3, 2, 2)))).toBe(
      '2026-03-02',
    );
    // Ending at midnight does not touch the next day.
    expect(toDateKey(lastDayOf(at(2026, 3, 1, 22), at(2026, 3, 2)))).toBe(
      '2026-03-01',
    );
    expect(toDateKey(lastDayOf(at(2026, 3, 1), at(2026, 3, 4)))).toBe(
      '2026-03-03',
    );
  });

  it('round-trips a slot key', () => {
    const date = at(2026, 3, 9, 7, 30);

    expect(slotKey(date)).toBe('2026-03-09T07:30');
    expect(parseSlotKey('2026-03-09T07:30')?.getTime()).toBe(date.getTime());
    expect(parseSlotKey('2026-03-09')).toBeNull();
  });
});

describe('resolveEventTimes', () => {
  it('reads dates, ISO strings and epoch milliseconds', () => {
    const start = at(2026, 3, 9, 9);

    expect(resolveEventTimes({ id: 'a', title: 'a', start })?.start).toEqual(
      start,
    );
    expect(
      resolveEventTimes({ id: 'a', title: 'a', start: '2026-03-09T09:00' })
        ?.start,
    ).toEqual(start);
    expect(
      resolveEventTimes({ id: 'a', title: 'a', start: start.getTime() })?.start,
    ).toEqual(start);
    expect(
      resolveEventTimes({ id: 'a', title: 'a', start: 'soon' }),
    ).toBeNull();
  });

  it('gives a timed event with no end one slot, and one with an end before its start too', () => {
    const start = at(2026, 3, 9, 9);

    expect(resolveEventTimes({ id: 'a', title: 'a', start }, 45)?.end).toEqual(
      at(2026, 3, 9, 9, 45),
    );
    expect(
      resolveEventTimes({ id: 'a', title: 'a', start, end: at(2026, 3, 9, 8) })
        ?.end,
    ).toEqual(at(2026, 3, 9, 9, 30));
  });

  it('rounds an all-day event to whole days', () => {
    expect(
      resolveEventTimes({
        id: 'a',
        title: 'a',
        start: at(2026, 3, 9, 15),
        allDay: true,
      }),
    ).toEqual({ start: at(2026, 3, 9), end: at(2026, 3, 10), allDay: true });
    expect(
      resolveEventTimes({
        id: 'a',
        title: 'a',
        start: at(2026, 3, 9),
        end: at(2026, 3, 11, 6),
        allDay: true,
      })?.end,
    ).toEqual(at(2026, 3, 12));
    expect(
      resolveEventTimes({
        id: 'a',
        title: 'a',
        start: at(2026, 3, 9),
        end: at(2026, 3, 9),
        allDay: true,
      })?.end,
    ).toEqual(at(2026, 3, 10));
  });
});

describe('andesExpandOccurrences', () => {
  it('keeps the events that touch the window, and not the ones that end where it begins', () => {
    const result = occurrences([
      event('in', at(2026, 3, 10, 9), at(2026, 3, 10, 10)),
      event('before', at(2026, 2, 27, 9), at(2026, 2, 27, 10)),
      event('ends-at-start', at(2026, 2, 28, 22), at(2026, 3, 1)),
      event('overlaps-start', at(2026, 2, 28, 22), at(2026, 3, 1, 2)),
      event('starts-at-end', at(2026, 4, 1), at(2026, 4, 1, 1)),
      event('bad', new Date(Number.NaN)),
    ]);

    expect(result.map((o) => o.event.id)).toEqual(['overlaps-start', 'in']);
  });

  it('sorts all-day and multi-day first, then by start, longest first', () => {
    const result = occurrences([
      event('late', at(2026, 3, 10, 14), at(2026, 3, 10, 15)),
      event('early', at(2026, 3, 10, 8), at(2026, 3, 10, 9)),
      event('trip', at(2026, 3, 9), at(2026, 3, 12), { allDay: true }),
      event('night', at(2026, 3, 10, 23), at(2026, 3, 11, 2)),
    ]);

    expect(result.map((o) => o.event.id)).toEqual([
      'trip',
      'night',
      'early',
      'late',
    ]);
  });

  it('expands a repeating event, keeping its duration', () => {
    const result = occurrences([
      event('standup', at(2026, 3, 2, 9), at(2026, 3, 2, 9, 15), {
        recurrence: { freq: 'WEEKLY', byDay: ['MO', 'WE'] },
      }),
    ]);

    expect(result.map((o) => toDateKey(o.start)).slice(0, 4)).toEqual([
      '2026-03-02',
      '2026-03-04',
      '2026-03-09',
      '2026-03-11',
    ]);
    expect(
      result.every((o) => o.end.getTime() - o.start.getTime() === 15 * 60_000),
    ).toBe(true);
    expect(result.every((o) => o.recurring)).toBe(true);
    expect(new Set(result.map((o) => o.key)).size).toBe(result.length);
  });

  it('expands a multi-day all-day event by whole days', () => {
    const result = occurrences([
      event('trip', at(2026, 3, 5), at(2026, 3, 8), {
        allDay: true,
        recurrence: { freq: 'WEEKLY' },
      }),
    ]);

    expect(
      result.map((o) => `${toDateKey(o.start)}..${toDateKey(o.end)}`),
    ).toEqual([
      '2026-03-05..2026-03-08',
      '2026-03-12..2026-03-15',
      '2026-03-19..2026-03-22',
      '2026-03-26..2026-03-29',
    ]);
  });

  it('catches an occurrence that began before the window and is still running', () => {
    const result = andesExpandOccurrences(
      [
        event('long', at(2026, 2, 27), at(2026, 3, 3), {
          allDay: true,
          recurrence: { freq: 'DAILY', interval: 7 },
        }),
      ],
      at(2026, 3, 1),
      at(2026, 3, 2),
    );

    expect(result.map((o) => toDateKey(o.start))).toEqual(['2026-02-27']);
  });

  it('honors exceptions and a count of the rule', () => {
    const result = occurrences([
      event('a', at(2026, 3, 2, 9), at(2026, 3, 2, 10), {
        recurrence: { freq: 'DAILY', count: 4, exceptions: ['2026-03-03'] },
      }),
    ]);

    expect(result.map((o) => toDateKey(o.start))).toEqual([
      '2026-03-02',
      '2026-03-04',
      '2026-03-05',
    ]);
  });

  it('uses the expander it is given', () => {
    const result = andesExpandOccurrences(
      [
        event('a', at(2026, 3, 2, 9), at(2026, 3, 2, 10), {
          recurrence: { freq: 'DAILY' },
        }),
      ],
      at(2026, 3, 1),
      at(2026, 4, 1),
      { expander: { expand: (_rule, start) => [start, at(2026, 3, 20, 9)] } },
    );

    expect(result.map((o) => toDateKey(o.start))).toEqual([
      '2026-03-02',
      '2026-03-20',
    ]);
  });
});

describe('andesGroupByDay and dayKeysOf', () => {
  it('lists an occurrence under every day it touches', () => {
    const [trip, meeting] = occurrences([
      event('trip', at(2026, 3, 9), at(2026, 3, 12), { allDay: true }),
      event('meeting', at(2026, 3, 10, 9), at(2026, 3, 10, 10)),
    ]);

    expect(dayKeysOf(must(trip))).toEqual([
      '2026-03-09',
      '2026-03-10',
      '2026-03-11',
    ]);

    const days = andesGroupByDay([must(trip), must(meeting)]);

    expect(days.get('2026-03-10')?.map((o) => o.event.id)).toEqual([
      'trip',
      'meeting',
    ]);
    expect(days.get('2026-03-11')?.map((o) => o.event.id)).toEqual(['trip']);
    expect(days.has('2026-03-12')).toBe(false);
  });

  it('tells a bar from a line', () => {
    const [bar, long, line] = occurrences([
      event('bar', at(2026, 3, 9), at(2026, 3, 10), { allDay: true }),
      event('long', at(2026, 3, 9, 22), at(2026, 3, 10, 2)),
      event('line', at(2026, 3, 9, 9), at(2026, 3, 9, 10)),
    ]);

    expect([
      spansDays(must(bar)),
      spansDays(must(long)),
      spansDays(must(line)),
    ]).toEqual([true, true, false]);
    expect(compareOccurrences(must(bar), must(line))).toBeLessThan(0);
  });
});

describe('andesLayoutRow', () => {
  const monday = at(2026, 3, 9);
  const row = (events: AndesCalendarEvent[], lanes?: number) =>
    andesLayoutRow(
      occurrences(events, at(2026, 3, 1), at(2026, 4, 1)),
      monday,
      7,
      lanes,
    );

  it('puts a bar over its days, and overlapping bars in separate lanes', () => {
    const layout = row([
      event('a', at(2026, 3, 9), at(2026, 3, 12), { allDay: true }),
      event('b', at(2026, 3, 11), at(2026, 3, 13), { allDay: true }),
      event('c', at(2026, 3, 12), at(2026, 3, 13), { allDay: true }),
    ]);
    const by = (id: string) =>
      layout.segments.find((s) => s.occurrence.event.id === id);

    expect([by('a')?.from, by('a')?.to, by('a')?.lane]).toEqual([0, 2, 0]);
    expect([by('b')?.from, by('b')?.to, by('b')?.lane]).toEqual([2, 3, 1]);
    // c starts after a ends, so it reuses lane 0.
    expect([by('c')?.from, by('c')?.lane]).toEqual([3, 0]);
    expect(layout.lanesUsed).toBe(2);
  });

  it('clips a bar to the row and says it goes on', () => {
    const layout = row([
      event('a', at(2026, 3, 6), at(2026, 3, 20), { allDay: true }),
    ]);

    expect(layout.segments[0]).toMatchObject({
      from: 0,
      to: 6,
      continuesBefore: true,
      continuesAfter: true,
    });
  });

  it('keeps an event that ends at midnight out of the next day', () => {
    const layout = row([event('a', at(2026, 3, 9, 22), at(2026, 3, 10))]);

    expect([
      must(layout.segments[0]).from,
      must(layout.segments[0]).to,
    ]).toEqual([0, 0]);
  });

  it('counts what does not fit in each column', () => {
    const layout = row(
      [
        event('a', at(2026, 3, 9, 8), at(2026, 3, 9, 9)),
        event('b', at(2026, 3, 9, 9), at(2026, 3, 9, 10)),
        event('c', at(2026, 3, 9, 10), at(2026, 3, 9, 11)),
        event('d', at(2026, 3, 9), at(2026, 3, 11), { allDay: true }),
      ],
      2,
    );

    expect(layout.visible).toHaveLength(2);
    expect(layout.hidden).toEqual([2, 0, 0, 0, 0, 0, 0]);
    expect(must(layout.hiddenOccurrences[0]).map((o) => o.event.id)).toEqual([
      'b',
      'c',
    ]);
  });

  it('shows everything when every lane is allowed', () => {
    const layout = row(
      Array.from({ length: 10 }, (_, index) =>
        event(`e${index}`, at(2026, 3, 9, index), at(2026, 3, 9, index + 1)),
      ),
    );

    expect(layout.visible).toHaveLength(10);
    expect(layout.hidden.every((count) => count === 0)).toBe(true);
  });

  it('leaves the events of other weeks out', () => {
    expect(
      row([event('x', at(2026, 3, 20, 9), at(2026, 3, 20, 10))]).segments,
    ).toEqual([]);
  });
});

describe('andesLayoutColumn', () => {
  const day = at(2026, 3, 9);
  const column = (events: AndesCalendarEvent[], from = 0, to = 24 * 60) =>
    andesLayoutColumn(
      occurrences(events, at(2026, 3, 1), at(2026, 4, 1)),
      day,
      from,
      to,
    );

  it('places a block by its minutes', () => {
    const [block] = column([
      event('a', at(2026, 3, 9, 9, 30), at(2026, 3, 9, 11)),
    ]);

    expect(block).toMatchObject({
      startMinutes: 570,
      endMinutes: 660,
      column: 0,
      columns: 1,
    });
  });

  it('shares the width between events that overlap', () => {
    const blocks = column([
      event('a', at(2026, 3, 9, 9), at(2026, 3, 9, 11)),
      event('b', at(2026, 3, 9, 10), at(2026, 3, 9, 12)),
      event('c', at(2026, 3, 9, 10, 30), at(2026, 3, 9, 11)),
      event('d', at(2026, 3, 9, 13), at(2026, 3, 9, 14)),
    ]);
    const by = (id: string) => blocks.find((b) => b.occurrence.event.id === id);

    expect([by('a')?.column, by('a')?.columns]).toEqual([0, 3]);
    expect([by('b')?.column, by('b')?.columns]).toEqual([1, 3]);
    expect([by('c')?.column, by('c')?.columns]).toEqual([2, 3]);
    // d is alone again.
    expect([by('d')?.column, by('d')?.columns]).toEqual([0, 1]);
  });

  it('puts events that touch end to end in the same column', () => {
    const blocks = column([
      event('a', at(2026, 3, 9, 9), at(2026, 3, 9, 10)),
      event('b', at(2026, 3, 9, 10), at(2026, 3, 9, 11)),
    ]);

    expect(blocks.map((b) => [b.column, b.columns])).toEqual([
      [0, 1],
      [0, 1],
    ]);
  });

  it('gives a short event a minimum height, and clips to the visible hours', () => {
    const [short] = column([
      event('a', at(2026, 3, 9, 9), at(2026, 3, 9, 9, 5)),
    ]);
    const [clipped] = column(
      [event('b', at(2026, 3, 9, 7), at(2026, 3, 9, 12))],
      9 * 60,
      18 * 60,
    );

    expect(must(short).endMinutes - must(short).startMinutes).toBe(20);
    expect([must(clipped).startMinutes, must(clipped).endMinutes]).toEqual([
      540, 720,
    ]);
  });

  it('cuts an event that runs past midnight at the day it is drawn in', () => {
    const night = occurrences([
      event('n', at(2026, 3, 9, 22), at(2026, 3, 10, 2)),
    ]);
    const first = andesLayoutColumn(night, at(2026, 3, 9));
    const second = andesLayoutColumn(night, at(2026, 3, 10));

    expect(first[0]).toMatchObject({
      startMinutes: 1320,
      endMinutes: 1440,
      continuesAfter: true,
    });
    expect(second[0]).toMatchObject({
      startMinutes: 0,
      endMinutes: 120,
      continuesBefore: true,
    });
  });

  it('leaves all-day events and the ones of other days out', () => {
    expect(
      column([
        event('a', at(2026, 3, 9), at(2026, 3, 10), { allDay: true }),
        event('b', at(2026, 3, 10, 9), at(2026, 3, 10, 10)),
      ]),
    ).toEqual([]);
  });
});

describe('views', () => {
  it('finds the days each view shows', () => {
    const date = at(2026, 3, 11);
    const keys = (
      view: Parameters<typeof andesRangeOfView>[0],
      start: 0 | 1 = 1,
    ) => {
      const range = andesRangeOfView(view, date, start);
      return [toDateKey(range.from), toDateKey(range.to)];
    };

    expect(keys('day')).toEqual(['2026-03-11', '2026-03-12']);
    expect(keys('week')).toEqual(['2026-03-09', '2026-03-16']);
    expect(keys('week', 0)).toEqual(['2026-03-08', '2026-03-15']);
    expect(keys('month')).toEqual(['2026-02-23', '2026-04-06']);
    expect(keys('month', 0)).toEqual(['2026-03-01', '2026-04-05']);
    expect(keys('agenda')).toEqual(['2026-03-01', '2026-04-01']);
    expect(keys('year')).toEqual(['2026-01-01', '2027-01-01']);
  });

  it('builds the weeks of the month grid', () => {
    const weeks = monthWeeks(at(2027, 2, 10), 1);

    expect(weeks).toHaveLength(4);
    expect(toDateKey(must(must(weeks[0])[0]))).toBe('2027-02-01');
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(monthWeeks(at(2026, 8, 10), 1)).toHaveLength(6);
  });

  it('steps a month, a week, a day or a year, clamping month ends', () => {
    const step = (
      view: Parameters<typeof andesStepView>[0],
      date: Date,
      direction: 1 | -1 = 1,
    ) => toDateKey(andesStepView(view, date, direction));

    expect(step('month', at(2026, 1, 31))).toBe('2026-02-28');
    expect(step('agenda', at(2026, 3, 31), -1)).toBe('2026-02-28');
    expect(step('week', at(2026, 3, 11))).toBe('2026-03-18');
    expect(step('day', at(2026, 3, 1), -1)).toBe('2026-02-28');
    expect(step('year', at(2028, 2, 29))).toBe('2029-02-28');
  });

  it('writes the title of a period', () => {
    const date = at(2026, 3, 11);

    expect(andesTitleOfView('month', date, 1, 'en-US')).toBe('March 2026');
    expect(andesTitleOfView('day', date, 1, 'en-US')).toBe(
      'Wednesday, March 11, 2026',
    );
    expect(andesTitleOfView('year', date, 1, 'en-US')).toBe('2026');
    expect(andesTitleOfView('week', date, 1, 'en-US')).toContain('March 9');
    expect(andesTitleOfView('week', date, 1, 'en-US')).toContain('15, 2026');
    expect(andesTitleOfView('month', date, 1, 'es')).toBe('marzo de 2026');
  });
});

describe('movedEventTimes', () => {
  const [timed] = occurrences([
    event('a', at(2026, 3, 9, 9, 30), at(2026, 3, 9, 10, 30)),
  ]);
  const [allDay] = occurrences([
    event('b', at(2026, 3, 9), at(2026, 3, 11), { allDay: true }),
  ]);

  it('moves a timed event by days and minutes and keeps its length', () => {
    const moved = movedEventTimes(
      must(timed),
      at(2026, 3, 11, 14),
      at(2026, 3, 11, 15),
    );

    expect(moved.start).toEqual(at(2026, 3, 11, 14));
    expect(moved.end).toEqual(at(2026, 3, 11, 15));
  });

  it('resizes by the end only', () => {
    const moved = movedEventTimes(
      must(timed),
      must(timed).start,
      at(2026, 3, 9, 12),
    );

    expect(moved.start).toEqual(must(timed).start);
    expect(moved.end).toEqual(at(2026, 3, 9, 12));
  });

  it('moves and resizes an all-day event by days', () => {
    expect(
      movedEventTimes(must(allDay), at(2026, 3, 12), at(2026, 3, 14)),
    ).toEqual({
      start: at(2026, 3, 12),
      end: at(2026, 3, 14),
    });
    expect(
      movedEventTimes(must(allDay), must(allDay).start, at(2026, 3, 15)),
    ).toEqual({
      start: at(2026, 3, 9),
      end: at(2026, 3, 15),
    });
  });

  it('moves a repeating series by the distance its occurrence moved', () => {
    const series = occurrences([
      event('s', at(2026, 3, 2, 9), at(2026, 3, 2, 10), {
        recurrence: { freq: 'WEEKLY' },
      }),
    ]);
    const second = series[1];
    const moved = movedEventTimes(
      must(second),
      at(2026, 3, 10, 11),
      at(2026, 3, 10, 12),
    );

    expect(moved.start).toEqual(at(2026, 3, 3, 11));
    expect(moved.end).toEqual(at(2026, 3, 3, 12));
  });
});

describe('occurrence order is stable', () => {
  it('breaks ties by title and key', () => {
    const list: AndesCalendarOccurrence[] = occurrences([
      event('b', at(2026, 3, 9, 9), at(2026, 3, 9, 10), { title: 'same' }),
      event('a', at(2026, 3, 9, 9), at(2026, 3, 9, 10), { title: 'same' }),
    ]);

    expect(list.map((o) => o.event.id)).toEqual(['a', 'b']);
  });
});
