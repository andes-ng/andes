import {
  andesExpandRecurrence,
  andesFormatRecurrence,
  andesIsEqualRecurrence,
  andesIsRecurrenceOccurrence,
  andesNormalizeRecurrence,
  andesParseRecurrenceDayKey,
  andesParseRecurrence,
  andesRecurrenceDayKey,
  andesValidateRecurrence,
  type AndesRecurrenceRule,
} from './recurrence-rule';
import { must } from '../../testing/must';

const day = (year: number, month: number, date: number, hour = 0, minute = 0) =>
  new Date(year, month - 1, date, hour, minute);

/** The occurrences as `YYYY-MM-DD` keys, which keeps the expectations readable. */
function keys(
  rule: AndesRecurrenceRule,
  start: Date,
  from: Date,
  to: Date,
  limit?: number,
): string[] {
  return andesExpandRecurrence(rule, start, from, to, limit).map(
    andesRecurrenceDayKey,
  );
}

describe('andesExpandRecurrence: daily', () => {
  const start = day(2026, 3, 1, 9, 30);

  it('repeats every day and keeps the time of the start', () => {
    const result = andesExpandRecurrence(
      { freq: 'DAILY' },
      start,
      day(2026, 3, 1),
      day(2026, 3, 4),
    );

    expect(result.map(andesRecurrenceDayKey)).toEqual([
      '2026-03-01',
      '2026-03-02',
      '2026-03-03',
    ]);
    expect(
      result.every((d) => d.getHours() === 9 && d.getMinutes() === 30),
    ).toBe(true);
  });

  it('honors the interval', () => {
    expect(
      keys(
        { freq: 'DAILY', interval: 3 },
        start,
        day(2026, 3, 1),
        day(2026, 3, 14),
      ),
    ).toEqual([
      '2026-03-01',
      '2026-03-04',
      '2026-03-07',
      '2026-03-10',
      '2026-03-13',
    ]);
  });

  it('reads the window as from inclusive, to exclusive', () => {
    expect(
      keys({ freq: 'DAILY' }, start, day(2026, 3, 3), day(2026, 3, 5)),
    ).toEqual(['2026-03-03', '2026-03-04']);
    // An occurrence at 09:30 is before a window that starts at 10:00 the same day.
    expect(
      andesExpandRecurrence(
        { freq: 'DAILY' },
        start,
        day(2026, 3, 3, 10),
        day(2026, 3, 4, 9, 30),
      ),
    ).toHaveLength(0);
    expect(
      andesExpandRecurrence(
        { freq: 'DAILY' },
        start,
        day(2026, 3, 3, 9, 30),
        day(2026, 3, 3, 9, 31),
      ),
    ).toHaveLength(1);
  });

  it('never returns an occurrence before the start', () => {
    expect(
      keys({ freq: 'DAILY' }, start, day(2026, 1, 1), day(2026, 3, 3)),
    ).toEqual(['2026-03-01', '2026-03-02']);
  });

  it('stops after count occurrences, counted from the start', () => {
    expect(
      keys(
        { freq: 'DAILY', count: 3 },
        start,
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-03-01', '2026-03-02', '2026-03-03']);
    // The count belongs to the series, not to the window: a later window sees the rest of it.
    expect(
      keys(
        { freq: 'DAILY', count: 5 },
        start,
        day(2026, 3, 4),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-03-04', '2026-03-05']);
  });

  it('includes the until day and nothing after it', () => {
    expect(
      keys(
        { freq: 'DAILY', until: '2026-03-03' },
        start,
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-03-01', '2026-03-02', '2026-03-03']);
  });

  it('stops at whichever of until and count comes first', () => {
    expect(
      keys(
        { freq: 'DAILY', until: '2026-03-10', count: 2 },
        start,
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-03-01', '2026-03-02']);
  });

  it('limits to weekdays with byDay', () => {
    expect(
      keys(
        { freq: 'DAILY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] },
        start,
        day(2026, 3, 1),
        day(2026, 3, 9),
      ),
    ).toEqual([
      '2026-03-02',
      '2026-03-03',
      '2026-03-04',
      '2026-03-05',
      '2026-03-06',
    ]);
  });

  it('returns at most the limit', () => {
    expect(
      andesExpandRecurrence(
        { freq: 'DAILY' },
        start,
        day(2026, 1, 1),
        day(2030, 1, 1),
        5,
      ),
    ).toHaveLength(5);
    expect(
      andesExpandRecurrence(
        { freq: 'DAILY' },
        start,
        day(2026, 1, 1),
        day(2030, 1, 1),
      ),
    ).toHaveLength(1000);
  });

  it('returns nothing for an empty or inverted window', () => {
    expect(
      keys({ freq: 'DAILY' }, start, day(2026, 3, 5), day(2026, 3, 5)),
    ).toEqual([]);
    expect(
      keys({ freq: 'DAILY' }, start, day(2026, 3, 9), day(2026, 3, 5)),
    ).toEqual([]);
  });

  it('returns nothing for an invalid date', () => {
    const bad = new Date(Number.NaN);

    expect(
      andesExpandRecurrence(
        { freq: 'DAILY' },
        bad,
        day(2026, 1, 1),
        day(2026, 2, 1),
      ),
    ).toEqual([]);
    expect(
      andesExpandRecurrence({ freq: 'DAILY' }, start, bad, day(2026, 2, 1)),
    ).toEqual([]);
    expect(
      andesExpandRecurrence({ freq: 'DAILY' }, start, day(2026, 1, 1), bad),
    ).toEqual([]);
  });
});

describe('andesExpandRecurrence: weekly', () => {
  const monday = day(2026, 3, 2, 8);

  it('repeats on the weekday of the start by default', () => {
    expect(
      keys({ freq: 'WEEKLY' }, monday, day(2026, 3, 1), day(2026, 3, 30)),
    ).toEqual(['2026-03-02', '2026-03-09', '2026-03-16', '2026-03-23']);
  });

  it('repeats on the chosen weekdays', () => {
    expect(
      keys(
        { freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'] },
        monday,
        day(2026, 3, 1),
        day(2026, 3, 15),
      ),
    ).toEqual([
      '2026-03-02',
      '2026-03-04',
      '2026-03-06',
      '2026-03-09',
      '2026-03-11',
      '2026-03-13',
    ]);
  });

  it('skips weeks with an interval', () => {
    expect(
      keys(
        { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'] },
        monday,
        day(2026, 3, 1),
        day(2026, 4, 6),
      ),
    ).toEqual([
      '2026-03-02',
      '2026-03-04',
      '2026-03-16',
      '2026-03-18',
      '2026-03-30',
      '2026-04-01',
    ]);
  });

  it('does not start before the start day, even in its week', () => {
    const wednesday = day(2026, 3, 4);

    expect(
      keys(
        { freq: 'WEEKLY', byDay: ['MO', 'WE'] },
        wednesday,
        day(2026, 3, 1),
        day(2026, 3, 12),
      ),
    ).toEqual(['2026-03-04', '2026-03-09', '2026-03-11']);
  });

  it('lets the week start decide which days share a fortnight', () => {
    // Sunday 2026-03-08 and Monday 2026-03-09: one week apart or in the same week.
    const sunday = day(2026, 3, 8);
    const range = [day(2026, 3, 1), day(2026, 3, 29)] as const;
    const rule: AndesRecurrenceRule = {
      freq: 'WEEKLY',
      interval: 2,
      byDay: ['SU', 'MO'],
    };

    // Monday-first weeks: the Sunday closes the week of Monday 2 March, so the next "on" week
    // is the one of 16 March, with its Monday the 16th and its Sunday the 22nd.
    expect(keys({ ...rule, weekStart: 'MO' }, sunday, ...range)).toEqual([
      '2026-03-08',
      '2026-03-16',
      '2026-03-22',
    ]);
    // Sunday-first weeks: Sunday and Monday belong to the same "on" week.
    expect(keys({ ...rule, weekStart: 'SU' }, sunday, ...range)).toEqual([
      '2026-03-08',
      '2026-03-09',
      '2026-03-22',
      '2026-03-23',
    ]);
  });
});

describe('andesExpandRecurrence: monthly', () => {
  it('repeats on the day of the start and skips months that lack it', () => {
    expect(
      keys(
        { freq: 'MONTHLY' },
        day(2026, 1, 31),
        day(2026, 1, 1),
        day(2026, 8, 1),
      ),
    ).toEqual(['2026-01-31', '2026-03-31', '2026-05-31', '2026-07-31']);
  });

  it('repeats on the last day of every month with byMonthDay -1', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [-1] },
        day(2026, 1, 31),
        day(2026, 1, 1),
        day(2026, 6, 1),
      ),
    ).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
      '2026-05-31',
    ]);
  });

  it('knows leap Februaries', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [-1], byMonth: [2] },
        day(2023, 1, 1),
        day(2023, 1, 1),
        day(2029, 1, 1),
      ),
    ).toEqual([
      '2023-02-28',
      '2024-02-29',
      '2025-02-28',
      '2026-02-28',
      '2027-02-28',
      '2028-02-29',
    ]);
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [29] },
        day(2026, 1, 29),
        day(2026, 1, 1),
        day(2026, 4, 1),
      ),
    ).toEqual(['2026-01-29', '2026-03-29']);
  });

  it('repeats on several days of the month', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [1, 15] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2026, 3, 1),
      ),
    ).toEqual(['2026-01-01', '2026-01-15', '2026-02-01', '2026-02-15']);
  });

  it('repeats on the nth weekday of the month', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byDay: [{ day: 'TU', nth: 2 }] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2026, 4, 1),
      ),
    ).toEqual(['2026-01-13', '2026-02-10', '2026-03-10']);
  });

  it('repeats on the last weekday of the month', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byDay: [{ day: 'FR', nth: -1 }] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2026, 4, 1),
      ),
    ).toEqual(['2026-01-30', '2026-02-27', '2026-03-27']);
  });

  it('skips a month with no fifth such weekday', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byDay: [{ day: 'MO', nth: 5 }] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2026, 6, 1),
      ),
    ).toEqual(['2026-03-30']);
  });

  it('picks the last weekday (Monday to Friday) of the month with bySetPos', () => {
    expect(
      keys(
        {
          freq: 'MONTHLY',
          byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
          bySetPos: [-1],
        },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2026, 6, 1),
      ),
    ).toEqual([
      '2026-01-30',
      '2026-02-27',
      '2026-03-31',
      '2026-04-30',
      '2026-05-29',
    ]);
  });

  it('keeps only the byDay weekdays that fall on the byMonthDay days', () => {
    // Friday the 13th.
    expect(
      keys(
        { freq: 'MONTHLY', byDay: ['FR'], byMonthDay: [13] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-02-13', '2026-03-13', '2026-11-13']);
  });

  it('honors the interval and the month list', () => {
    expect(
      keys(
        { freq: 'MONTHLY', interval: 3 },
        day(2026, 1, 10),
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-01-10', '2026-04-10', '2026-07-10', '2026-10-10']);
    expect(
      keys(
        { freq: 'MONTHLY', byMonth: [3, 9] },
        day(2026, 1, 10),
        day(2026, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2026-03-10', '2026-09-10']);
  });
});

describe('andesExpandRecurrence: yearly', () => {
  it('repeats on the date of the start', () => {
    expect(
      keys(
        { freq: 'YEARLY' },
        day(2024, 3, 14),
        day(2024, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2024-03-14', '2025-03-14', '2026-03-14']);
  });

  it('skips the years without a February 29', () => {
    expect(
      keys(
        { freq: 'YEARLY' },
        day(2024, 2, 29),
        day(2024, 1, 1),
        day(2033, 1, 1),
      ),
    ).toEqual(['2024-02-29', '2028-02-29', '2032-02-29']);
  });

  it('honors the interval', () => {
    expect(
      keys(
        { freq: 'YEARLY', interval: 2 },
        day(2024, 7, 4),
        day(2024, 1, 1),
        day(2030, 1, 1),
      ),
    ).toEqual(['2024-07-04', '2026-07-04', '2028-07-04']);
  });

  it('repeats on the nth weekday of a month', () => {
    // The fourth Thursday of November.
    expect(
      keys(
        { freq: 'YEARLY', byMonth: [11], byDay: [{ day: 'TH', nth: 4 }] },
        day(2024, 1, 1),
        day(2024, 1, 1),
        day(2027, 1, 1),
      ),
    ).toEqual(['2024-11-28', '2025-11-27', '2026-11-26']);
  });

  it('repeats in several months', () => {
    expect(
      keys(
        { freq: 'YEARLY', byMonth: [1, 7], byMonthDay: [1] },
        day(2026, 1, 1),
        day(2026, 1, 1),
        day(2027, 12, 31),
      ),
    ).toEqual(['2026-01-01', '2026-07-01', '2027-01-01', '2027-07-01']);
  });
});

describe('andesExpandRecurrence: hourly', () => {
  const start = day(2026, 3, 2, 8);

  it('adds whole hours', () => {
    const result = andesExpandRecurrence(
      { freq: 'HOURLY', interval: 6 },
      start,
      day(2026, 3, 2),
      day(2026, 3, 4),
    );

    expect(result.map((date) => date.getTime() - start.getTime())).toEqual(
      [0, 6, 12, 18, 24, 30, 36].map((hours) => hours * 3_600_000),
    );
  });

  it('is limited by the day filters, until and count', () => {
    expect(
      andesExpandRecurrence(
        { freq: 'HOURLY', interval: 12, byDay: ['TU'] },
        start,
        day(2026, 3, 1),
        day(2026, 3, 12),
      ).map(andesRecurrenceDayKey),
    ).toEqual(['2026-03-03', '2026-03-03', '2026-03-10', '2026-03-10']);
    expect(
      andesExpandRecurrence(
        { freq: 'HOURLY', count: 3 },
        start,
        day(2026, 3, 1),
        day(2026, 4, 1),
      ),
    ).toHaveLength(3);
    expect(
      andesExpandRecurrence(
        { freq: 'HOURLY', interval: 12, until: '2026-03-03' },
        start,
        day(2026, 3, 1),
        day(2026, 4, 1),
      ),
    ).toHaveLength(4);
  });

  it('is the same in a late window as walked from the start', () => {
    const rule: AndesRecurrenceRule = { freq: 'HOURLY', interval: 5 };
    const all = andesExpandRecurrence(
      rule,
      start,
      day(2026, 1, 1),
      day(2026, 6, 1),
      100_000,
    );
    const window = andesExpandRecurrence(
      rule,
      start,
      day(2026, 5, 3),
      day(2026, 5, 6),
      100_000,
    );

    expect(window.length).toBeGreaterThan(10);
    expect(window.map(Number)).toEqual(
      all
        .filter((date) => date >= day(2026, 5, 3) && date < day(2026, 5, 6))
        .map(Number),
    );
  });
});

describe('andesExpandRecurrence: on / off cycles', () => {
  const start = day(2026, 1, 5, 7);

  it('repeats 14 days on and 7 days off', () => {
    const result = keys(
      { freq: 'DAILY', cycle: { on: 14, off: 7 } },
      start,
      day(2026, 1, 1),
      day(2026, 2, 20),
    );

    expect(result).toHaveLength(14 + 14 + 4);
    expect(result[0]).toBe('2026-01-05');
    expect(result[13]).toBe('2026-01-18');
    // Seven days off: 19 to 25 January.
    expect(result[14]).toBe('2026-01-26');
    expect(result[27]).toBe('2026-02-08');
    expect(result[28]).toBe('2026-02-16');
    expect(result).not.toContain('2026-01-22');
    expect(result).not.toContain('2026-02-12');
  });

  it('counts days off across a month and a daylight-saving change', () => {
    const march = keys(
      { freq: 'DAILY', cycle: { on: 5, off: 2 } },
      day(2026, 3, 20, 6),
      day(2026, 3, 1),
      day(2026, 4, 10),
    );

    expect(march).toEqual([
      '2026-03-20',
      '2026-03-21',
      '2026-03-22',
      '2026-03-23',
      '2026-03-24',
      '2026-03-27',
      '2026-03-28',
      '2026-03-29',
      '2026-03-30',
      '2026-03-31',
      '2026-04-03',
      '2026-04-04',
      '2026-04-05',
      '2026-04-06',
      '2026-04-07',
    ]);
  });

  it('with no days off is every day', () => {
    expect(
      keys(
        { freq: 'DAILY', cycle: { on: 3, off: 0 } },
        start,
        day(2026, 1, 5),
        day(2026, 1, 9),
      ),
    ).toEqual(['2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08']);
  });

  it('works with count and until', () => {
    expect(
      keys(
        { freq: 'DAILY', cycle: { on: 2, off: 1 }, count: 5 },
        start,
        day(2026, 1, 1),
        day(2026, 3, 1),
      ),
    ).toEqual([
      '2026-01-05',
      '2026-01-06',
      '2026-01-08',
      '2026-01-09',
      '2026-01-11',
    ]);
    expect(
      keys(
        { freq: 'DAILY', cycle: { on: 2, off: 1 }, until: '2026-01-08' },
        start,
        day(2026, 1, 1),
        day(2026, 3, 1),
      ),
    ).toEqual(['2026-01-05', '2026-01-06', '2026-01-08']);
  });

  it('is the same in a window a year later as walked from the start', () => {
    const rule: AndesRecurrenceRule = {
      freq: 'DAILY',
      cycle: { on: 14, off: 7 },
    };
    const all = keys(rule, start, day(2026, 1, 1), day(2028, 1, 1));
    const later = keys(rule, start, day(2027, 3, 1), day(2027, 4, 1));

    expect(later.length).toBeGreaterThan(10);
    expect(later).toEqual(
      all.filter((key) => key >= '2027-03-01' && key < '2027-04-01'),
    );
  });

  it('is ignored for a rule that is not daily', () => {
    expect(
      keys(
        { freq: 'WEEKLY', cycle: { on: 2, off: 1 } },
        start,
        day(2026, 1, 1),
        day(2026, 1, 20),
      ),
    ).toEqual(['2026-01-05', '2026-01-12', '2026-01-19']);
  });
});

describe('andesExpandRecurrence: exceptions', () => {
  const start = day(2026, 3, 2, 8);

  it('leaves the excepted days out', () => {
    expect(
      keys(
        { freq: 'WEEKLY', exceptions: [day(2026, 3, 9, 15), '2026-03-23'] },
        start,
        day(2026, 3, 1),
        day(2026, 3, 30),
      ),
    ).toEqual(['2026-03-02', '2026-03-16']);
  });

  it('still counts an excepted day toward count', () => {
    expect(
      keys(
        { freq: 'WEEKLY', count: 3, exceptions: ['2026-03-09'] },
        start,
        day(2026, 3, 1),
        day(2026, 6, 1),
      ),
    ).toEqual(['2026-03-02', '2026-03-16']);
  });

  it('ignores an exception that is not a day', () => {
    expect(
      keys(
        {
          freq: 'WEEKLY',
          count: 2,
          exceptions: ['nope', new Date(Number.NaN)],
        },
        start,
        day(2026, 3, 1),
        day(2026, 6, 1),
      ),
    ).toEqual(['2026-03-02', '2026-03-09']);
  });
});

describe('andesExpandRecurrence: jumping to the window', () => {
  const start = day(2020, 1, 31, 10);
  const rules: Record<string, AndesRecurrenceRule> = {
    daily: { freq: 'DAILY' },
    'daily every 5': { freq: 'DAILY', interval: 5 },
    weekly: { freq: 'WEEKLY', interval: 3, byDay: ['MO', 'TH'] },
    'weekly sunday-first': {
      freq: 'WEEKLY',
      interval: 2,
      byDay: ['SU', 'SA'],
      weekStart: 'SU',
    },
    monthly: { freq: 'MONTHLY' },
    'monthly last day': { freq: 'MONTHLY', interval: 2, byMonthDay: [-1] },
    'monthly second tuesday': {
      freq: 'MONTHLY',
      byDay: [{ day: 'TU', nth: 2 }],
    },
    yearly: { freq: 'YEARLY', interval: 2 },
    until: { freq: 'DAILY', interval: 7, until: '2026-12-31' },
  };

  it.each(Object.entries(rules))(
    '%s: a late window matches the whole series',
    (_name, rule) => {
      const all = andesExpandRecurrence(
        rule,
        start,
        day(2020, 1, 1),
        day(2028, 1, 1),
        100_000,
      );
      for (const [from, to] of [
        [day(2024, 5, 17), day(2024, 7, 2)],
        [day(2025, 12, 28), day(2026, 1, 9)],
        [day(2027, 2, 1), day(2027, 3, 1)],
      ] as const) {
        const window = andesExpandRecurrence(rule, start, from, to, 100_000);

        expect(window.map(Number)).toEqual(
          all.filter((date) => date >= from && date < to).map(Number),
        );
      }
    },
  );

  it('a counted series is read from its start', () => {
    const rule: AndesRecurrenceRule = { freq: 'DAILY', count: 100 };

    expect(keys(rule, start, day(2020, 4, 1), day(2020, 6, 1))).toEqual(
      keys(rule, start, day(2020, 1, 1), day(2021, 1, 1)).filter(
        (key) => key >= '2020-04-01' && key < '2020-06-01',
      ),
    );
    expect(keys(rule, start, day(2021, 1, 1), day(2022, 1, 1))).toEqual([]);
  });

  it('does not walk a year at a time for a rule that never matches', () => {
    // The 30th of February: nothing, and it still returns.
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [30], byMonth: [2] },
        start,
        day(2020, 1, 1),
        day(2030, 1, 1),
      ),
    ).toEqual([]);
  });
});

describe('andesExpandRecurrence: time zones and daylight saving', () => {
  it('keeps the wall-clock time of the start all year', () => {
    const all = andesExpandRecurrence(
      { freq: 'DAILY' },
      day(2026, 1, 1, 9, 15),
      day(2026, 1, 1),
      day(2027, 1, 1),
    );

    expect(all).toHaveLength(365);
    expect(all.every((d) => d.getHours() === 9 && d.getMinutes() === 15)).toBe(
      true,
    );
    // One calendar day per occurrence, whatever the length of the day in this zone.
    all.slice(1).forEach((date, index) => {
      const previous = must(all[index]);
      expect(
        new Date(
          previous.getFullYear(),
          previous.getMonth(),
          previous.getDate() + 1,
        ).getDate(),
      ).toBe(date.getDate());
    });
  });

  it('keeps the time across the spring and autumn changes of this zone', () => {
    const weekly = andesExpandRecurrence(
      { freq: 'WEEKLY' },
      day(2026, 1, 3, 18, 45),
      day(2026, 1, 1),
      day(2027, 1, 1),
    );

    expect(weekly).toHaveLength(52);
    expect(
      weekly.every((d) => d.getHours() === 18 && d.getMinutes() === 45),
    ).toBe(true);
  });

  it('moves a time that does not exist to the next valid one, only on that day', () => {
    // 02:30 does not exist on the night the clock jumps from 02:00 to 03:00 (where it does).
    const result = andesExpandRecurrence(
      { freq: 'DAILY' },
      day(2026, 3, 1, 2, 30),
      day(2026, 3, 1),
      day(2026, 4, 1),
    );

    expect(result).toHaveLength(31);
    const off = result.filter(
      (d) => d.getHours() !== 2 || d.getMinutes() !== 30,
    );
    expect(off.length).toBeLessThanOrEqual(1);
    for (const date of off) {
      expect(date.getHours()).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps the dates of a month-end series across the change', () => {
    expect(
      keys(
        { freq: 'MONTHLY', byMonthDay: [-1] },
        day(2026, 1, 31, 23, 30),
        day(2026, 1, 1),
        day(2026, 12, 31),
      ),
    ).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
      '2026-05-31',
      '2026-06-30',
      '2026-07-31',
      '2026-08-31',
      '2026-09-30',
      '2026-10-31',
      '2026-11-30',
    ]);
  });
});

describe('andesIsRecurrenceOccurrence', () => {
  it('says whether a day belongs to the series', () => {
    const start = day(2026, 3, 2, 8);
    const rule: AndesRecurrenceRule = { freq: 'WEEKLY', interval: 2 };

    expect(andesIsRecurrenceOccurrence(rule, start, day(2026, 3, 16, 22))).toBe(
      true,
    );
    expect(andesIsRecurrenceOccurrence(rule, start, day(2026, 3, 9))).toBe(
      false,
    );
    expect(andesIsRecurrenceOccurrence(rule, start, day(2026, 2, 16))).toBe(
      false,
    );
  });
});

describe('andesNormalizeRecurrence', () => {
  it('writes the defaults out', () => {
    expect(andesNormalizeRecurrence({ freq: 'WEEKLY' })).toEqual({
      freq: 'WEEKLY',
      interval: 1,
      byDay: [],
      byMonthDay: [],
      byMonth: [],
      bySetPos: [],
      weekStart: 1,
      cycle: null,
      until: null,
      count: null,
      exceptions: [],
    });
  });

  it('sorts and de-duplicates the lists and drops what is out of range', () => {
    const rule = andesNormalizeRecurrence({
      freq: 'MONTHLY',
      interval: 0,
      byDay: [
        'FR',
        { day: 'MO', nth: 2 },
        'FR',
        { day: 'XX' as never },
        { day: 'WE', nth: 9 },
      ],
      byMonthDay: [15, 1, 15, 0, 40],
      byMonth: [12, 3, 13],
      count: 0,
    });

    expect(rule.interval).toBe(1);
    expect(rule.byDay).toEqual([
      { weekday: 1, nth: 2 },
      { weekday: 3 },
      { weekday: 5 },
    ]);
    expect(rule.byMonthDay).toEqual([1, 15]);
    expect(rule.byMonth).toEqual([3, 12]);
    expect(rule.count).toBeNull();
  });

  it('drops nth where there is no month to count in', () => {
    expect(
      andesNormalizeRecurrence({
        freq: 'WEEKLY',
        byDay: [{ day: 'TU', nth: 2 }],
      }).byDay,
    ).toEqual([{ weekday: 2 }]);
  });

  it('keeps a cycle for a daily rule only, and it replaces the by-lists', () => {
    const daily = andesNormalizeRecurrence({
      freq: 'DAILY',
      interval: 4,
      byDay: ['MO'],
      cycle: { on: 14, off: 7 },
    });

    expect(daily.cycle).toEqual({ on: 14, off: 7 });
    expect(daily.interval).toBe(1);
    expect(daily.byDay).toEqual([]);
    expect(
      andesNormalizeRecurrence({ freq: 'WEEKLY', cycle: { on: 1, off: 1 } })
        .cycle,
    ).toBeNull();
  });

  it('accepts an until written with a time', () => {
    expect(
      andesNormalizeRecurrence({
        freq: 'DAILY',
        until: '2026-05-01T10:00:00',
      }).until,
    ).toBe('2026-05-01');
    expect(
      andesNormalizeRecurrence({ freq: 'DAILY', until: 'soon' }).until,
    ).toBeNull();
  });
});

describe('andesValidateRecurrence', () => {
  it('accepts a good rule', () => {
    expect(
      andesValidateRecurrence({
        freq: 'WEEKLY',
        interval: 2,
        byDay: ['MO', 'WE'],
        until: '2026-12-31',
      }),
    ).toEqual([]);
  });

  it('names what is wrong', () => {
    const problems = andesValidateRecurrence({
      freq: 'WEEKLY',
      interval: 0,
      count: 2,
      until: '2026-12-31',
      byDay: [{ day: 'MO', nth: 0 }],
      byMonthDay: [40],
      byMonth: [13],
      cycle: { on: 0, off: -1 },
    });

    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringContaining('interval'),
        expect.stringContaining('until or count'),
        expect.stringContaining('nth'),
        expect.stringContaining('byMonthDay'),
        expect.stringContaining('byMonth'),
        expect.stringContaining('cycle needs a DAILY'),
        expect.stringContaining('cycle.on'),
        expect.stringContaining('cycle.off'),
      ]),
    );
    expect(andesValidateRecurrence({ freq: 'MINUTELY' as never })).toHaveLength(
      1,
    );
    expect(
      andesValidateRecurrence({ freq: 'DAILY', until: '2026-02-30' }),
    ).toHaveLength(1);
  });
});

describe('andesIsEqualRecurrence', () => {
  it('compares the series, not the spelling', () => {
    expect(
      andesIsEqualRecurrence(
        { freq: 'WEEKLY', byDay: ['WE', 'MO'], interval: 1 },
        { freq: 'WEEKLY', byDay: ['MO', 'WE', 'MO'] },
      ),
    ).toBe(true);
    expect(
      andesIsEqualRecurrence(
        { freq: 'WEEKLY' },
        { freq: 'WEEKLY', interval: 2 },
      ),
    ).toBe(false);
    expect(andesIsEqualRecurrence(null, undefined)).toBe(true);
    expect(andesIsEqualRecurrence({ freq: 'DAILY' }, null)).toBe(false);
  });
});

describe('RRULE text', () => {
  it('formats a rule', () => {
    expect(andesFormatRecurrence({ freq: 'DAILY' })).toBe('FREQ=DAILY');
    expect(
      andesFormatRecurrence({
        freq: 'WEEKLY',
        interval: 2,
        byDay: ['WE', 'MO'],
        weekStart: 'SU',
        until: '2026-12-31',
      }),
    ).toBe('FREQ=WEEKLY;INTERVAL=2;WKST=SU;BYDAY=MO,WE;UNTIL=20261231');
    expect(
      andesFormatRecurrence({
        freq: 'MONTHLY',
        byDay: [
          { day: 'FR', nth: -1 },
          { day: 'TU', nth: 2 },
        ],
        count: 6,
      }),
    ).toBe('FREQ=MONTHLY;BYDAY=2TU,-1FR;COUNT=6');
    expect(
      andesFormatRecurrence({ freq: 'DAILY', cycle: { on: 14, off: 7 } }),
    ).toBe('FREQ=DAILY;X-CYCLE=14,7');
  });

  it('parses what it formats', () => {
    const rules: AndesRecurrenceRule[] = [
      { freq: 'DAILY' },
      { freq: 'DAILY', cycle: { on: 14, off: 7 }, count: 8 },
      {
        freq: 'WEEKLY',
        interval: 2,
        byDay: ['MO', 'WE'],
        weekStart: 'SU',
        until: '2026-12-31',
      },
      { freq: 'MONTHLY', byMonthDay: [-1], bySetPos: [1] },
      { freq: 'MONTHLY', byDay: [{ day: 'TU', nth: 2 }] },
      { freq: 'YEARLY', byMonth: [11], byDay: [{ day: 'TH', nth: 4 }] },
    ];

    for (const rule of rules) {
      const parsed = andesParseRecurrence(andesFormatRecurrence(rule));

      expect(parsed).not.toBeNull();
      expect(andesIsEqualRecurrence(parsed, rule)).toBe(true);
    }
  });

  it('reads the prefix optionally, any case, and a UNTIL with a time', () => {
    expect(andesParseRecurrence('freq=weekly;byday=mo,fr')).toEqual({
      freq: 'WEEKLY',
      byDay: ['MO', 'FR'],
    });
    expect(
      andesParseRecurrence('FREQ=DAILY;UNTIL=20261231T235959Z')?.until,
    ).toBe('2026-12-31');
    expect(andesParseRecurrence('FREQ=DAILY;X-SOMETHING=1')).toEqual({
      freq: 'DAILY',
    });
  });

  it.each([
    '',
    '',
    'INTERVAL=2',
    'FREQ=MINUTELY',
    'FREQ=DAILY;INTERVAL=0',
    'FREQ=DAILY;INTERVAL=x',
    'FREQ=DAILY;COUNT=-1',
    'FREQ=DAILY;UNTIL=2026',
    'FREQ=DAILY;UNTIL=20260230',
    'FREQ=WEEKLY;BYDAY=XX',
    'FREQ=WEEKLY;WKST=ZZ',
    'FREQ=MONTHLY;BYMONTHDAY=a',
    'FREQ=DAILY;X-CYCLE=0,7',
    'FREQ=DAILY;X-CYCLE=14',
  ])('rejects %j', (text) => {
    expect(andesParseRecurrence(text)).toBeNull();
  });
});

describe('day keys', () => {
  it('round-trips a day and refuses one that does not exist', () => {
    expect(andesRecurrenceDayKey(day(2026, 2, 5))).toBe('2026-02-05');
    expect(
      andesRecurrenceDayKey(andesParseRecurrenceDayKey('2024-02-29') as Date),
    ).toBe('2024-02-29');
    expect(andesParseRecurrenceDayKey('2026-02-29')).toBeNull();
    expect(andesParseRecurrenceDayKey('2026-13-01')).toBeNull();
    expect(andesParseRecurrenceDayKey('26-1-1')).toBeNull();
  });
});
