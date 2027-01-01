/**
 * Recurrence rules: the data model and the pure functions behind `AndesRecurrencePicker` and
 * anything else that repeats an event.
 *
 * This file imports nothing (no Angular, no component), so it can be copied or shipped on its
 * own. It builds on the native `Date` and `Intl` only.
 *
 * ## The model
 *
 * A rule is a plain, JSON-serializable object, the iCalendar `RRULE` of RFC 5545 with the same
 * names: `freq` and `interval` ("every 2 weeks"), `byDay` / `byMonthDay` / `byMonth` /
 * `bySetPos` ("on Monday and Wednesday", "on the last Friday", "on the 1st and 15th"), an end
 * (`until`, or `count` occurrences), `weekStart`, and `exceptions` (the `EXDATE`s: days the
 * series skips). `andesFormatRecurrence` and `andesParseRecurrence` convert to and from the
 * `FREQ=WEEKLY;BYDAY=MO,WE` text, so a rule can travel as a string.
 *
 * One extension covers what the iCalendar rule cannot say: `cycle` repeats a block of days on
 * followed by a block of days off ("14 days on, 7 off", written `X-CYCLE=14,7`). It belongs to a
 * `DAILY` rule, starts on the start date and counts calendar days.
 *
 * ## Dates
 *
 * A rule is expanded from a `start` date. Every occurrence keeps the start's local wall-clock
 * time and is built with the `Date` constructor in local time, so an occurrence at 09:00 stays at
 * 09:00 across a daylight-saving change (a time that does not exist that day, such as 02:30 on
 * the spring-forward night, moves to the next valid time like any local `Date`). Days are
 * compared by their local year, month and day, never by 24-hour spans. An `HOURLY` rule is the
 * exception: it adds whole hours of real time.
 *
 * ## What is and is not supported
 *
 * Supported: the five frequencies with `interval`; `byDay` (a weekday, or the nth weekday of the
 * month with `nth`), `byMonthDay` (negative counts from the end), `byMonth`, `bySetPos`,
 * `weekStart`, `until`, `count`, `exceptions` (days left out, still counted) and `cycle`. The
 * start itself is part of the series only when it matches the rule. In a yearly rule `byDay` and
 * `byMonthDay` are read inside each month of `byMonth` (the start's month when it is empty); the
 * "nth weekday of the whole year" form is not supported. Times of day other than the start's
 * (`BYHOUR` and the like), `RDATE` and `BYWEEKNO` / `BYYEARDAY` are out of scope.
 */

/** How often the rule repeats. */
export type AndesRecurrenceFreq =
  'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

/** The two-letter weekday codes of RFC 5545. */
export type AndesWeekdayCode = 'SU' | 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA';

/** A weekday of a rule, with the nth of its month: `{ day: 'TU', nth: -1 }` is the last Tuesday. */
export interface AndesRecurrenceDay {
  readonly day: AndesWeekdayCode;
  /**
   * `1` to `5`, or `-1` to `-5` counting from the end of the month (`-1` is the last).
   * Left out, the rule means every such weekday.
   */
  readonly nth?: number;
}

/** A block of days on followed by a block of days off, repeated. */
export interface AndesRecurrenceCycle {
  /** Consecutive days with an occurrence, at least 1. */
  readonly on: number;
  /** Consecutive days without one that follow, `0` or more. */
  readonly off: number;
}

/** A repeat rule. Plain data: it can be stored as JSON and compared with `andesIsEqualRecurrence`. */
export interface AndesRecurrenceRule {
  readonly freq: AndesRecurrenceFreq;
  /** Every `interval`-th period (every 2 weeks). At least 1; `1` when left out. */
  readonly interval?: number;
  /** The number of occurrences, counting the ones an exception removes. Excludes `until`. */
  readonly count?: number;
  /**
   * The last day an occurrence may fall on (inclusive). A string is read as its calendar day
   * (`2026-12-31` or `2026-12-31T23:59:59`): the part before the `T`, not a converted instant.
   */
  readonly until?: Date | string;
  /** The weekdays the series falls on: a code means every such weekday, an object may carry `nth`. */
  readonly byDay?: readonly (AndesWeekdayCode | AndesRecurrenceDay)[];
  /** Days of the month, `1` to `31`, or `-1` (last) to `-31` counting from the end. */
  readonly byMonthDay?: readonly number[];
  /** Months of the year, `1` (January) to `12`. */
  readonly byMonth?: readonly number[];
  /**
   * Keeps only the given positions (1-based, negative from the end) of the days a period
   * produces: `-1` with the weekdays Monday to Friday is "the last weekday of the month".
   */
  readonly bySetPos?: readonly number[];
  /** The day a week starts on, for weekly rules with an interval above 1. `MO` when left out. */
  readonly weekStart?: AndesWeekdayCode;
  /** Days the series skips (`EXDATE`), as dates or `YYYY-MM-DD` days. They still count toward `count`. */
  readonly exceptions?: readonly (Date | string)[];
  /** "N days on, M days off". `DAILY` only; it replaces `interval`, `byDay` and the like. */
  readonly cycle?: AndesRecurrenceCycle;
}

/** A rule with every default written out, in numbers, every list sorted and de-duplicated. */
export interface AndesRecurrenceNormalizedRule {
  readonly freq: AndesRecurrenceFreq;
  readonly interval: number;
  /** `weekday` is `0` Sunday through `6` Saturday. */
  readonly byDay: readonly {
    readonly weekday: number;
    readonly nth?: number;
  }[];
  readonly byMonthDay: readonly number[];
  readonly byMonth: readonly number[];
  readonly bySetPos: readonly number[];
  /** `0` Sunday through `6` Saturday. */
  readonly weekStart: number;
  readonly cycle: AndesRecurrenceCycle | null;
  /** `YYYY-MM-DD`, or `null`. */
  readonly until: string | null;
  readonly count: number | null;
  /** `YYYY-MM-DD` days, ascending. */
  readonly exceptions: readonly string[];
}

/** What expansion needs of a recurrence engine: the picker's own functions satisfy it. */
export interface AndesRecurrenceExpander {
  /** The start of every occurrence of `recurrence`, anchored at `start`, that falls in `[from, to)`. */
  expand(
    recurrence: AndesRecurrenceRule,
    start: Date,
    from: Date,
    to: Date,
  ): readonly Date[];
}

const WEEKDAY_CODES: readonly AndesWeekdayCode[] = [
  'SU',
  'MO',
  'TU',
  'WE',
  'TH',
  'FR',
  'SA',
];

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

const DEFAULT_LIMIT = 1000;

/** The most periods one expansion walks, so a rule that never matches cannot spin. */
const MAX_PERIODS = 200_000;

/** The frequencies, shortest first. */
export const ANDES_RECURRENCE_FREQS: readonly AndesRecurrenceFreq[] = [
  'HOURLY',
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'YEARLY',
];

/** The weekday code of `0` Sunday through `6` Saturday. */
export function andesWeekdayCode(weekday: number): AndesWeekdayCode {
  return WEEKDAY_CODES[((Math.trunc(weekday) % 7) + 7) % 7] ?? 'SU';
}

// --- Days -----------------------------------------------------------------------------------

function pad(value: number, width = 2): string {
  return String(Math.abs(value)).padStart(width, '0');
}

/** `YYYY-MM-DD` of the local day of `date`. */
export function andesRecurrenceDayKey(date: Date): string {
  const year = date.getFullYear();
  return `${year < 0 ? '-' : ''}${pad(year, 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The local midnight of a `YYYY-MM-DD` key, or `null` when it is not a real day. */
export function andesParseRecurrenceDayKey(key: string): Date | null {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
  if (!parts) {
    return null;
  }
  const [year, month, day] = [
    Number(parts[1]),
    Number(parts[2]),
    Number(parts[3]),
  ];
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

type Time = readonly [number, number, number, number];

/** A local date at a wall-clock time, for any year (`new Date` reads 0-99 as 1900-1999). */
function localDate(year: number, month: number, day: number, time: Time): Date {
  const date = new Date(2000, 0, 1, time[0], time[1], time[2], time[3]);
  date.setFullYear(year, month, day);
  return date;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** Whole calendar days from `a` to `b`, by local year, month and day. */
function dayDiff(a: Date, b: Date): number {
  const first = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const second = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((second - first) / DAY_MS);
}

/** The `YYYY-MM-DD` day a date or a date string names, or `null`. */
function toKey(value: Date | string): string | null {
  if (typeof value === 'string') {
    const date = andesParseRecurrenceDayKey(value.slice(0, 10));
    return date ? andesRecurrenceDayKey(date) : null;
  }
  return value instanceof Date && !Number.isNaN(value.getTime())
    ? andesRecurrenceDayKey(value)
    : null;
}

/** The `nth` occurrence of `weekday` in a month (negative from the end), or `null`. */
function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number,
): number | null {
  const length = daysInMonth(year, month);
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const firstMatch = 1 + ((weekday - first + 7) % 7);
  if (nth > 0) {
    const day = firstMatch + (nth - 1) * 7;
    return day <= length ? day : null;
  }
  const last = firstMatch + Math.floor((length - firstMatch) / 7) * 7;
  const day = last + (nth + 1) * 7;
  return day >= 1 ? day : null;
}

// --- Normalization ---------------------------------------------------------------------------

function wholeNumber(value: unknown): number | null {
  const number = typeof value === 'string' ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number)
    ? Math.trunc(number)
    : null;
}

function weekdayIndex(code: unknown): number {
  return typeof code === 'string'
    ? WEEKDAY_CODES.indexOf(code.toUpperCase() as AndesWeekdayCode)
    : -1;
}

function entryDay(
  entry: AndesWeekdayCode | AndesRecurrenceDay,
): AndesWeekdayCode {
  return typeof entry === 'object' && entry
    ? entry.day
    : (entry as AndesWeekdayCode);
}

function uniqueSorted(values: readonly number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

/**
 * The rule with every default written out and every list cleaned: values out of range are
 * dropped, lists are sorted and de-duplicated, `cycle` is kept only for a daily rule and then
 * replaces `interval` and the by-lists. Never throws; `andesValidateRecurrence` reports problems.
 */
export function andesNormalizeRecurrence(
  rule: AndesRecurrenceRule,
): AndesRecurrenceNormalizedRule {
  const upper = String(rule.freq).toUpperCase() as AndesRecurrenceFreq;
  const freq = ANDES_RECURRENCE_FREQS.includes(upper) ? upper : 'DAILY';
  const wkst = weekdayIndex(rule.weekStart);
  const weekStart = wkst >= 0 ? wkst : 1;
  const count = wholeNumber(rule.count);
  const exceptions = [
    ...new Set(
      (rule.exceptions ?? [])
        .map(toKey)
        .filter((key): key is string => key !== null),
    ),
  ].sort();
  const end = {
    until: rule.until ? toKey(rule.until) : null,
    count: count !== null && count >= 1 ? count : null,
    exceptions,
  };

  const on = wholeNumber(rule.cycle?.on);
  const off = wholeNumber(rule.cycle?.off);
  if (freq === 'DAILY' && on !== null && on >= 1) {
    return {
      freq,
      interval: 1,
      byDay: [],
      byMonthDay: [],
      byMonth: [],
      bySetPos: [],
      weekStart,
      cycle: { on, off: off !== null && off >= 0 ? off : 0 },
      ...end,
    };
  }

  const interval = wholeNumber(rule.interval);
  const days = new Map<string, { weekday: number; nth?: number }>();
  for (const entry of rule.byDay ?? []) {
    const weekday = weekdayIndex(entryDay(entry));
    if (weekday < 0) {
      continue;
    }
    const nth = typeof entry === 'object' ? wholeNumber(entry.nth) : null;
    // `nth` only means something where there is a month to count in.
    const keep =
      nth !== null &&
      nth !== 0 &&
      Math.abs(nth) <= 5 &&
      (freq === 'MONTHLY' || freq === 'YEARLY');
    days.set(
      `${weekday}:${keep ? nth : ''}`,
      keep ? { weekday, nth } : { weekday },
    );
  }
  const numbers = (
    list: readonly number[] | undefined,
    valid: (n: number) => boolean,
  ) =>
    uniqueSorted(
      (list ?? [])
        .map(wholeNumber)
        .filter((value): value is number => value !== null && valid(value)),
    );
  return {
    freq,
    interval: interval !== null && interval >= 1 ? interval : 1,
    byDay: [...days.values()].sort(
      (a, b) => a.weekday - b.weekday || (a.nth ?? 0) - (b.nth ?? 0),
    ),
    byMonthDay: numbers(rule.byMonthDay, (n) => n !== 0 && Math.abs(n) <= 31),
    byMonth: numbers(rule.byMonth, (n) => n >= 1 && n <= 12),
    bySetPos: numbers(rule.bySetPos, (n) => n !== 0 && Math.abs(n) <= 366),
    weekStart,
    cycle: null,
    ...end,
  };
}

/** The problems of a rule as short sentences; an empty list when the rule is usable. */
export function andesValidateRecurrence(rule: AndesRecurrenceRule): string[] {
  const problems: string[] = [];
  if (!ANDES_RECURRENCE_FREQS.includes(rule.freq)) {
    problems.push('freq must be HOURLY, DAILY, WEEKLY, MONTHLY or YEARLY');
  }
  if (
    rule.interval !== undefined &&
    !((wholeNumber(rule.interval) ?? 0) >= 1)
  ) {
    problems.push('interval must be a whole number of at least 1');
  }
  if (rule.count !== undefined && !((wholeNumber(rule.count) ?? 0) >= 1)) {
    problems.push('count must be a whole number of at least 1');
  }
  if (rule.until !== undefined && toKey(rule.until) === null) {
    problems.push('until must be a date or a YYYY-MM-DD day');
  }
  if (rule.until !== undefined && rule.count !== undefined) {
    problems.push('use until or count, not both');
  }
  if (rule.weekStart !== undefined && weekdayIndex(rule.weekStart) < 0) {
    problems.push(`weekStart is not a weekday code: ${String(rule.weekStart)}`);
  }
  for (const exception of rule.exceptions ?? []) {
    if (toKey(exception) === null) {
      problems.push('exceptions must be dates or YYYY-MM-DD days');
      break;
    }
  }
  if (rule.cycle) {
    if (rule.freq !== 'DAILY') {
      problems.push('a cycle needs a DAILY rule');
    }
    if (!((wholeNumber(rule.cycle.on) ?? 0) >= 1)) {
      problems.push('cycle.on must be a whole number of at least 1');
    }
    if (!((wholeNumber(rule.cycle.off) ?? -1) >= 0)) {
      problems.push('cycle.off must be a whole number of at least 0');
    }
  }
  for (const entry of rule.byDay ?? []) {
    const day = entryDay(entry);
    if (weekdayIndex(day) < 0) {
      problems.push(`byDay has an invalid weekday: ${String(day)}`);
    }
    const nth = typeof entry === 'object' ? entry.nth : undefined;
    if (nth !== undefined && (nth === 0 || Math.abs(nth) > 5)) {
      problems.push('nth must be 1 to 5 or -1 to -5');
    }
  }
  for (const day of rule.byMonthDay ?? []) {
    if (day === 0 || Math.abs(day) > 31) {
      problems.push(`byMonthDay has an invalid day: ${day}`);
    }
  }
  for (const month of rule.byMonth ?? []) {
    if (month < 1 || month > 12) {
      problems.push(`byMonth has an invalid month: ${month}`);
    }
  }
  return problems;
}

/** Whether two rules mean the same series (compared after normalizing). */
export function andesIsEqualRecurrence(
  a: AndesRecurrenceRule | null | undefined,
  b: AndesRecurrenceRule | null | undefined,
): boolean {
  if (!a || !b) {
    return !a && !b;
  }
  return (
    JSON.stringify(andesNormalizeRecurrence(a)) ===
    JSON.stringify(andesNormalizeRecurrence(b))
  );
}

// --- Text: RRULE -----------------------------------------------------------------------------

/**
 * The rule as text, parts in a fixed order: `FREQ`, `INTERVAL`, `WKST`, `BYMONTH`, `BYMONTHDAY`,
 * `BYDAY`, `BYSETPOS`, `UNTIL` (as a `YYYYMMDD` date), `COUNT`, then the `X-CYCLE` extension:
 * `FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;COUNT=10`. Defaults (an interval of 1, a Monday week
 * start) are left out. `exceptions` are not part of an `RRULE` (they are `EXDATE` lines) and are
 * not written.
 */
export function andesFormatRecurrence(rule: AndesRecurrenceRule): string {
  const normalized = andesNormalizeRecurrence(rule);
  const parts = [`FREQ=${normalized.freq}`];
  if (normalized.interval > 1) {
    parts.push(`INTERVAL=${normalized.interval}`);
  }
  if (normalized.freq === 'WEEKLY' && normalized.weekStart !== 1) {
    parts.push(`WKST=${WEEKDAY_CODES[normalized.weekStart]}`);
  }
  if (normalized.byMonth.length) {
    parts.push(`BYMONTH=${normalized.byMonth.join(',')}`);
  }
  if (normalized.byMonthDay.length) {
    parts.push(`BYMONTHDAY=${normalized.byMonthDay.join(',')}`);
  }
  if (normalized.byDay.length) {
    parts.push(
      `BYDAY=${normalized.byDay
        .map((day) => `${day.nth ?? ''}${WEEKDAY_CODES[day.weekday]}`)
        .join(',')}`,
    );
  }
  if (normalized.bySetPos.length) {
    parts.push(`BYSETPOS=${normalized.bySetPos.join(',')}`);
  }
  if (normalized.until) {
    parts.push(`UNTIL=${normalized.until.replace(/-/g, '')}`);
  }
  if (normalized.count !== null) {
    parts.push(`COUNT=${normalized.count}`);
  }
  if (normalized.cycle) {
    parts.push(`X-CYCLE=${normalized.cycle.on},${normalized.cycle.off}`);
  }
  return parts.join(';');
}

function parseNumberList(text: string | undefined): number[] | null {
  if (text === undefined) {
    return [];
  }
  const values: number[] = [];
  for (const piece of text.split(',')) {
    if (!/^[+-]?\d+$/.test(piece.trim())) {
      return null;
    }
    values.push(Number(piece));
  }
  return values;
}

function parseUntil(text: string): string | null {
  const [day = '', time, ...rest] = text.trim().split('T');
  const parts = /^(\d{4})(\d{2})(\d{2})$/.exec(day);
  if (!parts || rest.length > 0) {
    return null;
  }
  if (time !== undefined && !/^\d{6}Z?$/.test(time)) {
    return null;
  }
  // A UTC instant (`...Z`) is read as its calendar day: the series ends that day.
  const date = andesParseRecurrenceDayKey(
    `${parts[1]}-${parts[2]}-${parts[3]}`,
  );
  return date ? andesRecurrenceDayKey(date) : null;
}

/**
 * Reads `FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261231` (a leading `RRULE:` is accepted, keys are
 * case-insensitive). Returns `null` when the text is not a rule this library can express: no
 * or an unknown `FREQ`, or a part with a malformed value. Parts it does not know are ignored.
 */
export function andesParseRecurrence(text: string): AndesRecurrenceRule | null {
  const body = text.trim().replace(/^RRULE:/i, '');
  const parts = new Map<string, string>();
  for (const piece of body.split(';')) {
    const at = piece.indexOf('=');
    if (at > 0) {
      parts.set(
        piece.slice(0, at).trim().toUpperCase(),
        piece.slice(at + 1).trim(),
      );
    }
  }
  const freq = ANDES_RECURRENCE_FREQS.find(
    (candidate) => candidate === parts.get('FREQ')?.toUpperCase(),
  );
  if (!freq) {
    return null;
  }
  const rule: {
    -readonly [K in keyof AndesRecurrenceRule]: AndesRecurrenceRule[K];
  } = { freq };

  const interval = parts.get('INTERVAL');
  if (interval !== undefined) {
    if (!/^\d+$/.test(interval) || Number(interval) < 1) {
      return null;
    }
    rule.interval = Number(interval);
  }
  const count = parts.get('COUNT');
  if (count !== undefined) {
    if (!/^\d+$/.test(count) || Number(count) < 1) {
      return null;
    }
    rule.count = Number(count);
  }
  const until = parts.get('UNTIL');
  if (until !== undefined) {
    const key = parseUntil(until);
    if (!key) {
      return null;
    }
    rule.until = key;
  }
  const weekStart = parts.get('WKST');
  if (weekStart !== undefined) {
    const index = weekdayIndex(weekStart);
    if (index < 0) {
      return null;
    }
    rule.weekStart = andesWeekdayCode(index);
  }
  const monthDays = parseNumberList(parts.get('BYMONTHDAY'));
  const months = parseNumberList(parts.get('BYMONTH'));
  const positions = parseNumberList(parts.get('BYSETPOS'));
  if (!monthDays || !months || !positions) {
    return null;
  }
  if (monthDays.length) {
    rule.byMonthDay = monthDays;
  }
  if (months.length) {
    rule.byMonth = months;
  }
  if (positions.length) {
    rule.bySetPos = positions;
  }
  const byDay = parts.get('BYDAY');
  if (byDay !== undefined) {
    const days: (AndesWeekdayCode | AndesRecurrenceDay)[] = [];
    for (const piece of byDay.split(',')) {
      const token = piece.trim();
      const order = token.slice(0, -2);
      const match =
        order === '' || /^[+-]?\d{1,2}$/.test(order)
          ? /^([A-Za-z]{2})$/.exec(token.slice(-2))
          : null;
      const weekday = match?.[1] ? weekdayIndex(match[1]) : -1;
      if (!match || weekday < 0) {
        return null;
      }
      days.push(
        order
          ? { day: andesWeekdayCode(weekday), nth: Number(order) }
          : andesWeekdayCode(weekday),
      );
    }
    rule.byDay = days;
  }
  const cycle = parts.get('X-CYCLE');
  if (cycle !== undefined) {
    const numbers = parseNumberList(cycle);
    const [on = 0, off = -1] = numbers ?? [];
    if (numbers?.length !== 2 || on < 1 || off < 0) {
      return null;
    }
    rule.cycle = { on, off };
  }
  return rule;
}

// --- Expansion -------------------------------------------------------------------------------

/** One day a period produces. */
interface Day {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

function pickPositions<T>(
  items: readonly T[],
  positions: readonly number[],
): T[] {
  if (!positions.length) {
    return [...items];
  }
  const chosen = new Set<number>();
  for (const position of positions) {
    const index = position > 0 ? position - 1 : items.length + position;
    if (index >= 0 && index < items.length) {
      chosen.add(index);
    }
  }
  return items.filter((_, index) => chosen.has(index));
}

/** The days of a month a monthly (or yearly) rule falls on, ascending. */
function monthDays(
  rule: AndesRecurrenceNormalizedRule,
  year: number,
  month: number,
  startDay: number,
): number[] {
  const length = daysInMonth(year, month);
  const fromMonthDay = rule.byMonthDay.length
    ? new Set(
        rule.byMonthDay
          .map((day) => (day > 0 ? day : length + day + 1))
          .filter((day) => day >= 1 && day <= length),
      )
    : null;
  let fromWeekday: Set<number> | null = null;
  if (rule.byDay.length) {
    fromWeekday = new Set();
    for (const { weekday, nth } of rule.byDay) {
      if (nth !== undefined) {
        const day = nthWeekdayOfMonth(year, month, weekday, nth);
        if (day !== null) {
          fromWeekday.add(day);
        }
      } else {
        for (let day = 1; day <= length; day++) {
          if (new Date(Date.UTC(year, month, day)).getUTCDay() === weekday) {
            fromWeekday.add(day);
          }
        }
      }
    }
  }
  let days: number[];
  if (fromMonthDay && fromWeekday) {
    days = [...fromMonthDay].filter((day) => fromWeekday?.has(day));
  } else if (fromMonthDay ?? fromWeekday) {
    days = [...((fromMonthDay ?? fromWeekday) as Set<number>)];
  } else {
    days = startDay <= length ? [startDay] : [];
  }
  return days.sort((a, b) => a - b);
}

function dayOf(date: Date): Day {
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
  };
}

function shiftDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/** Midnight of the first day of the week that holds `date`. */
function weekAnchor(date: Date, weekStart: number): Date {
  return shiftDays(date, -((date.getDay() - weekStart + 7) % 7));
}

/** The `by*` limits of an hourly, daily or weekly rule on one date. */
function dayFilter(
  rule: AndesRecurrenceNormalizedRule,
  date: Date,
  weekdayChecked = false,
): boolean {
  if (rule.byMonth.length && !rule.byMonth.includes(date.getMonth() + 1)) {
    return false;
  }
  if (rule.byMonthDay.length) {
    const length = daysInMonth(date.getFullYear(), date.getMonth());
    const day = date.getDate();
    if (
      !rule.byMonthDay.some(
        (entry) => (entry > 0 ? entry : length + entry + 1) === day,
      )
    ) {
      return false;
    }
  }
  if (!weekdayChecked && rule.byDay.length) {
    return rule.byDay.some((entry) => entry.weekday === date.getDay());
  }
  return true;
}

/** The days one period produces, before `bySetPos`, in order. Not for an hourly rule. */
function periodDays(
  rule: AndesRecurrenceNormalizedRule,
  start: Date,
  step: number,
): Day[] {
  const days: Day[] = [];
  if (rule.cycle) {
    const length = rule.cycle.on + rule.cycle.off;
    for (let offset = 0; offset < rule.cycle.on; offset++) {
      days.push(dayOf(shiftDays(start, step * length + offset)));
    }
    return days;
  }
  if (rule.freq === 'DAILY') {
    const date = shiftDays(start, step);
    return dayFilter(rule, date) ? [dayOf(date)] : days;
  }
  if (rule.freq === 'WEEKLY') {
    const anchor = weekAnchor(start, rule.weekStart);
    const weekdays = rule.byDay.length
      ? new Set(rule.byDay.map((day) => day.weekday))
      : new Set([start.getDay()]);
    for (let offset = 0; offset < 7; offset++) {
      const date = shiftDays(anchor, step * 7 + offset);
      if (weekdays.has(date.getDay()) && dayFilter(rule, date, true)) {
        days.push(dayOf(date));
      }
    }
    return days;
  }
  if (rule.freq === 'MONTHLY') {
    const first = new Date(2000, 0, 1);
    first.setFullYear(start.getFullYear(), start.getMonth() + step, 1);
    const [year, month] = [first.getFullYear(), first.getMonth()];
    if (rule.byMonth.length && !rule.byMonth.includes(month + 1)) {
      return days;
    }
    return monthDays(rule, year, month, start.getDate()).map((day) => ({
      year,
      month,
      day,
    }));
  }
  const year = start.getFullYear() + step;
  const months = rule.byMonth.length
    ? rule.byMonth.map((m) => m - 1)
    : [start.getMonth()];
  for (const month of months) {
    for (const day of monthDays(rule, year, month, start.getDate())) {
      days.push({ year, month, day });
    }
  }
  return days;
}

/** How far one step of the walk advances: a cycle, or `interval` periods. */
function stride(rule: AndesRecurrenceNormalizedRule): number {
  return rule.cycle ? 1 : rule.interval;
}

/**
 * How many periods to skip to land just before `from`, so a series that began years ago is not
 * walked from its first day. One period of margin is kept: the first period it yields may hold
 * days before `from`, which the caller filters.
 */
function firstStep(
  rule: AndesRecurrenceNormalizedRule,
  start: Date,
  from: Date,
): number {
  let periods: number;
  if (rule.cycle) {
    periods = Math.floor(
      dayDiff(start, from) / (rule.cycle.on + rule.cycle.off),
    );
    return Math.max(0, periods - 1);
  }
  switch (rule.freq) {
    case 'HOURLY':
      periods = Math.floor((from.getTime() - start.getTime()) / HOUR_MS);
      break;
    case 'DAILY':
      periods = dayDiff(start, from);
      break;
    case 'WEEKLY':
      periods = Math.floor(
        dayDiff(weekAnchor(start, rule.weekStart), from) / 7,
      );
      break;
    case 'MONTHLY':
      periods =
        (from.getFullYear() - start.getFullYear()) * 12 +
        from.getMonth() -
        start.getMonth();
      break;
    default:
      periods = from.getFullYear() - start.getFullYear();
  }
  return Math.max(0, Math.floor(periods / rule.interval) - 1) * rule.interval;
}

/** The first moment of the period `step` periods after the start. */
function periodStart(
  rule: AndesRecurrenceNormalizedRule,
  start: Date,
  step: number,
): Date {
  if (rule.cycle) {
    return shiftDays(start, step * (rule.cycle.on + rule.cycle.off));
  }
  switch (rule.freq) {
    case 'HOURLY':
      return new Date(start.getTime() + step * HOUR_MS);
    case 'DAILY':
      return shiftDays(start, step);
    case 'WEEKLY':
      return shiftDays(weekAnchor(start, rule.weekStart), step * 7);
    case 'MONTHLY': {
      const first = new Date(2000, 0, 1);
      first.setFullYear(start.getFullYear(), start.getMonth() + step, 1);
      return first;
    }
    default: {
      const first = new Date(2000, 0, 1);
      first.setFullYear(start.getFullYear() + step, 0, 1);
      return first;
    }
  }
}

/**
 * The start of every occurrence of `rule` that begins in `[from, to)`, in order, with the
 * start's wall-clock time. `rule.exceptions` are days left out of the result; they still count
 * toward a rule's `count`. At most `limit` (1000) occurrences are returned.
 *
 * It is a pure function of its arguments and walks only the periods that can reach the window,
 * so a series that began years ago costs no more than a new one. A rule that is invalid (see
 * `andesValidateRecurrence`) is read through `andesNormalizeRecurrence` and never throws.
 *
 * To also catch an occurrence that began before `from` and is still running (a multi-day
 * event), expand from `from` minus the event's duration.
 */
export function andesExpandRecurrence(
  rule: AndesRecurrenceRule,
  start: Date,
  from: Date,
  to: Date,
  limit: number = DEFAULT_LIMIT,
): Date[] {
  const result: Date[] = [];
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(from.getTime()) ||
    Number.isNaN(to.getTime())
  ) {
    return result;
  }
  const normalized = andesNormalizeRecurrence(rule);
  const most = Math.max(0, limit);
  const skipped = new Set(normalized.exceptions);
  const time: Time = [
    start.getHours(),
    start.getMinutes(),
    start.getSeconds(),
    start.getMilliseconds(),
  ];
  const lastDay = normalized.until;
  let emitted = 0;

  // A series that is counted is walked from its start; any other can jump to the window.
  let step = normalized.count !== null ? 0 : firstStep(normalized, start, from);

  for (let walked = 0; walked < MAX_PERIODS; walked++) {
    let candidates: Date[];
    if (normalized.freq === 'HOURLY' && !normalized.cycle) {
      const moment = periodStart(normalized, start, step);
      candidates = dayFilter(normalized, moment) ? [moment] : [];
    } else {
      candidates = pickPositions(
        periodDays(normalized, start, step),
        normalized.bySetPos,
      ).map(({ year, month, day }) => localDate(year, month, day, time));
    }
    for (const occurrence of candidates) {
      if (occurrence < start) {
        continue;
      }
      const key = andesRecurrenceDayKey(occurrence);
      if (lastDay !== null && key > lastDay) {
        return result;
      }
      if (occurrence >= to) {
        return result;
      }
      emitted++;
      if (occurrence >= from && !skipped.has(key)) {
        result.push(occurrence);
        if (result.length >= most) {
          return result;
        }
      }
      if (normalized.count !== null && emitted >= normalized.count) {
        return result;
      }
    }
    step += stride(normalized);
    if (periodStart(normalized, start, step) >= to) {
      return result;
    }
  }
  return result;
}

/** Whether `date` is an occurrence of the series (by its day), exceptions aside. */
export function andesIsRecurrenceOccurrence(
  rule: AndesRecurrenceRule,
  start: Date,
  date: Date,
): boolean {
  const from = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const { exceptions: _exceptions, ...bare } = rule;
  return (
    andesExpandRecurrence(bare, start, from, shiftDays(from, 1), 1).length > 0
  );
}

/** The default expander: `andesExpandRecurrence`. */
export const ANDES_RECURRENCE_EXPANDER: AndesRecurrenceExpander = {
  expand: (recurrence, start, from, to) =>
    andesExpandRecurrence(recurrence, start, from, to),
};
