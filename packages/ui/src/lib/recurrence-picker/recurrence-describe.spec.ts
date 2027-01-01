import {
  ANDES_RECURRENCE_LABELS,
  andesDescribeRecurrence,
  andesRecurrenceMonthName,
  andesRecurrenceWeekdayName,
} from './recurrence-describe';

const options = { locale: 'en-US' };

describe('andesRecurrenceWeekdayName and andesRecurrenceMonthName', () => {
  it('names the weekdays from Sunday, whatever the time zone', () => {
    expect(
      [0, 1, 2, 3, 4, 5, 6].map((day) =>
        andesRecurrenceWeekdayName(day, 'long', 'en-US'),
      ),
    ).toEqual([
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ]);
    expect(andesRecurrenceWeekdayName(1, 'short', 'en-US')).toBe('Mon');
    expect(andesRecurrenceWeekdayName(1, 'narrow', 'en-US')).toBe('M');
    expect(andesRecurrenceWeekdayName(1, 'long', 'es')).toBe('lunes');
  });

  it('names the months', () => {
    expect(andesRecurrenceMonthName(1, 'long', 'en-US')).toBe('January');
    expect(andesRecurrenceMonthName(12, 'short', 'en-US')).toBe('Dec');
    expect(andesRecurrenceMonthName(3, 'long', 'es')).toBe('marzo');
  });
});

describe('andesDescribeRecurrence', () => {
  it('says "does not repeat" for no rule', () => {
    expect(andesDescribeRecurrence(null, options)).toBe('Does not repeat');
    expect(andesDescribeRecurrence(undefined, options)).toBe('Does not repeat');
  });

  it.each([
    [{ freq: 'DAILY' }, 'Every day'],
    [{ freq: 'DAILY', interval: 3 }, 'Every 3 days'],
    [{ freq: 'WEEKLY' }, 'Every week'],
    [
      { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'] },
      'Every 2 weeks on Monday and Wednesday',
    ],
    [
      { freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'] },
      'Every week on Monday, Wednesday, and Friday',
    ],
    [
      { freq: 'MONTHLY', byMonthDay: [1, 15] },
      'Every month on day 1 and day 15',
    ],
    [{ freq: 'MONTHLY', byMonthDay: [-1] }, 'Every month on the last day'],
    [
      { freq: 'MONTHLY', byMonthDay: [5, -1] },
      'Every month on day 5 and the last day',
    ],
    [
      { freq: 'MONTHLY', byDay: [{ day: 'TU', nth: 2 }] },
      'Every month on the second Tuesday',
    ],
    [
      { freq: 'MONTHLY', byDay: [{ day: 'FR', nth: -1 }] },
      'Every month on the last Friday',
    ],
    [
      { freq: 'YEARLY', byMonth: [11], byDay: [{ day: 'TH', nth: 4 }] },
      'Every year in November on the fourth Thursday',
    ],
    [
      { freq: 'YEARLY', byMonth: [3, 9], byMonthDay: [1] },
      'Every year in March and September on day 1',
    ],
    [{ freq: 'DAILY', cycle: { on: 14, off: 7 } }, '14 days on, 7 days off'],
    [{ freq: 'DAILY', cycle: { on: 1, off: 1 } }, '1 day on, 1 day off'],
    [{ freq: 'DAILY', count: 1 }, 'Every day, once'],
    [{ freq: 'DAILY', count: 5 }, 'Every day, 5 times'],
    [
      { freq: 'WEEKLY', byDay: ['MO'], until: '2026-12-31' },
      'Every week on Monday, until December 31, 2026',
    ],
    [
      { freq: 'DAILY', cycle: { on: 14, off: 7 }, count: 4 },
      '14 days on, 7 days off, 4 times',
    ],
  ] as const)('%j reads "%s"', (rule, sentence) => {
    expect(andesDescribeRecurrence(rule as never, options)).toBe(sentence);
  });

  it('names the start weekday, day and month a rule leaves out when it is given the start', () => {
    const start = new Date(2026, 2, 11);

    expect(
      andesDescribeRecurrence({ freq: 'WEEKLY' }, { ...options, start }),
    ).toBe('Every week on Wednesday');
    expect(
      andesDescribeRecurrence({ freq: 'MONTHLY' }, { ...options, start }),
    ).toBe('Every month on day 11');
    expect(
      andesDescribeRecurrence({ freq: 'YEARLY' }, { ...options, start }),
    ).toBe('Every year in March on day 11');
    expect(
      andesDescribeRecurrence({ freq: 'DAILY' }, { ...options, start }),
    ).toBe('Every day');
  });

  it('writes the names in the locale', () => {
    expect(
      andesDescribeRecurrence(
        { freq: 'WEEKLY', byDay: ['MO', 'WE'] },
        { locale: 'es' },
      ),
    ).toContain('lunes');
  });

  it('takes any of the wording from labels', () => {
    expect(
      andesDescribeRecurrence(
        { freq: 'DAILY', cycle: { on: 14, off: 7 } },
        { ...options, labels: { cycle: (on, off) => `${on}x${off}` } },
      ),
    ).toBe('14x7');
    expect(
      andesDescribeRecurrence(null, {
        ...options,
        labels: { doesNotRepeat: 'Once' },
      }),
    ).toBe('Once');
  });

  it('has an ordinal for every position a rule can use', () => {
    expect(
      [1, 2, 3, 4, 5, -1, -2].map((n) => ANDES_RECURRENCE_LABELS.ordinal(n)),
    ).toEqual([
      'first',
      'second',
      'third',
      'fourth',
      'fifth',
      'last',
      'second to last',
    ]);
    expect(ANDES_RECURRENCE_LABELS.ordinal(9)).toBe('9');
  });
});
