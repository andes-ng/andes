import {
  andesNormalizeRecurrence,
  andesParseRecurrenceDayKey,
  type AndesRecurrenceFreq,
  type AndesRecurrenceRule,
} from './recurrence-rule';

/*
 * The sentence for a rule ("Every 2 weeks on Monday and Wednesday, until 31 December 2026"),
 * kept pure like `recurrence-rule.ts`: native `Intl` only and no import from a component, so it
 * ships with the rule on its own. Every piece of wording is a label a caller can replace.
 */

/** The words `andesDescribeRecurrence` builds a sentence from. Replace any of them to translate. */
export interface AndesRecurrenceLabels {
  /** Said for no rule. */
  readonly doesNotRepeat: string;
  /** The lead of the sentence: "Every day", "Every 3 weeks". */
  readonly every: (frequency: AndesRecurrenceFreq, interval: number) => string;
  /** "on Monday and Wednesday", "on day 1 and the last day". `list` is already joined. */
  readonly on: (list: string) => string;
  /** A day of the month inside that list: "day 15". */
  readonly monthDay: (day: number) => string;
  /** The last day of the month inside that list: "the last day". */
  readonly lastDay: string;
  /** "on the second Tuesday". */
  readonly onNthWeekday: (nth: string, weekday: string) => string;
  /** The name of a position in the month: `1` first, `2` second, `-1` last, `-2` second to last. */
  readonly ordinal: (position: number) => string;
  /** "in March and September". `list` is already joined. */
  readonly inMonths: (list: string) => string;
  /** "until 31 December 2026". `date` is already formatted. */
  readonly until: (date: string) => string;
  /** "6 times". */
  readonly times: (count: number) => string;
  /** "14 days on, 7 days off". */
  readonly cycle: (on: number, off: number) => string;
}

const ORDINALS: Record<number, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  [-1]: 'last',
  [-2]: 'second to last',
  [-3]: 'third to last',
  [-4]: 'fourth to last',
  [-5]: 'fifth to last',
};

const UNITS: Record<AndesRecurrenceFreq, readonly [string, string]> = {
  HOURLY: ['hour', 'hours'],
  DAILY: ['day', 'days'],
  WEEKLY: ['week', 'weeks'],
  MONTHLY: ['month', 'months'],
  YEARLY: ['year', 'years'],
};

/** The English wording. */
export const ANDES_RECURRENCE_LABELS: AndesRecurrenceLabels = {
  doesNotRepeat: 'Does not repeat',
  every: (frequency, interval) =>
    interval === 1
      ? `Every ${UNITS[frequency][0]}`
      : `Every ${interval} ${UNITS[frequency][1]}`,
  on: (list) => `on ${list}`,
  monthDay: (day) => `day ${day}`,
  lastDay: 'the last day',
  onNthWeekday: (nth, weekday) => `on the ${nth} ${weekday}`,
  ordinal: (position) => ORDINALS[position] ?? String(position),
  inMonths: (list) => `in ${list}`,
  until: (date) => `until ${date}`,
  times: (count) => (count === 1 ? 'once' : `${count} times`),
  cycle: (on, off) =>
    `${on} ${on === 1 ? 'day' : 'days'} on, ${off} ${off === 1 ? 'day' : 'days'} off`,
};

/** Options of `andesDescribeRecurrence`. */
export interface AndesRecurrenceDescribeOptions {
  /**
   * The first day of the series. A rule that names no weekday (weekly), no day (monthly) or no
   * month and day (yearly) repeats on the start's: with it the sentence says which.
   */
  readonly start?: Date | undefined;
  /** The BCP 47 locale of the weekday, month and date names. The runtime's when left out. */
  readonly locale?: string | undefined;
  /** Replaces any of the wording. */
  readonly labels?: Partial<AndesRecurrenceLabels>;
}

/** 1 January 2023 was a Sunday: the day the weekday names are read from. */
const SUNDAY = 1;

/** The name of a weekday (`0` Sunday), `long` or `short`. */
export function andesRecurrenceWeekdayName(
  weekday: number,
  style: 'long' | 'short' | 'narrow' = 'long',
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: style,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2023, 0, SUNDAY + weekday)));
}

/** The name of a month (`1` January). */
export function andesRecurrenceMonthName(
  month: number,
  style: 'long' | 'short' = 'long',
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    month: style,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2023, month - 1, 1)));
}

function joinList(
  items: readonly string[],
  locale: string | undefined,
): string {
  return new Intl.ListFormat(locale, {
    type: 'conjunction',
    style: 'long',
  }).format(items);
}

/**
 * The rule as a sentence, for a summary line, a tooltip or a screen reader:
 * "Every 2 weeks on Monday and Wednesday, until 31 December 2026". `null` reads as
 * `labels.doesNotRepeat`.
 */
export function andesDescribeRecurrence(
  rule: AndesRecurrenceRule | null | undefined,
  options: AndesRecurrenceDescribeOptions = {},
): string {
  const labels = { ...ANDES_RECURRENCE_LABELS, ...options.labels };
  if (!rule) {
    return labels.doesNotRepeat;
  }
  const locale = options.locale;
  const normalized = andesNormalizeRecurrence(rule);

  const end: string[] = [];
  if (normalized.until) {
    const date = andesParseRecurrenceDayKey(normalized.until);
    if (date) {
      end.push(
        labels.until(
          new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date),
        ),
      );
    }
  }
  if (normalized.count !== null) {
    end.push(labels.times(normalized.count));
  }

  if (normalized.cycle) {
    return [
      labels.cycle(normalized.cycle.on, normalized.cycle.off),
      ...end,
    ].join(', ');
  }

  const start = options.start;
  const noDays = !normalized.byDay.length && !normalized.byMonthDay.length;
  const byMonth =
    normalized.byMonth.length || !start || normalized.freq !== 'YEARLY'
      ? normalized.byMonth
      : [start.getMonth() + 1];
  const byMonthDay =
    start &&
    noDays &&
    (normalized.freq === 'MONTHLY' || normalized.freq === 'YEARLY')
      ? [start.getDate()]
      : normalized.byMonthDay;
  const byDay =
    start && noDays && normalized.freq === 'WEEKLY'
      ? [{ weekday: start.getDay() as 0 }]
      : normalized.byDay;

  const parts = [labels.every(normalized.freq, normalized.interval)];
  if (byMonth.length) {
    parts.push(
      labels.inMonths(
        joinList(
          byMonth.map((month) =>
            andesRecurrenceMonthName(month, 'long', locale),
          ),
          locale,
        ),
      ),
    );
  }
  if (byMonthDay.length) {
    const items = byMonthDay
      .filter((day) => day > 0)
      .map((day) => labels.monthDay(day));
    if (byMonthDay.includes(-1)) {
      items.push(labels.lastDay);
    }
    if (items.length) {
      parts.push(labels.on(joinList(items, locale)));
    }
  }
  const nthDays = byDay.filter((day) => day.nth !== undefined);
  const plainDays = byDay.filter((day) => day.nth === undefined);
  for (const day of nthDays) {
    parts.push(
      labels.onNthWeekday(
        labels.ordinal(day.nth as number),
        andesRecurrenceWeekdayName(day.weekday, 'long', locale),
      ),
    );
  }
  if (plainDays.length) {
    parts.push(
      labels.on(
        joinList(
          plainDays.map((day) =>
            andesRecurrenceWeekdayName(day.weekday, 'long', locale),
          ),
          locale,
        ),
      ),
    );
  }
  return [parts.join(' '), ...end].join(', ');
}
