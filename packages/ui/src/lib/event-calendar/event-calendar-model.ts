import {
  addDays,
  addMonths,
  addYears,
  coerceDateTime,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  toDateKey,
  type AndesWeekday,
} from '../date-utils';
import {
  ANDES_RECURRENCE_EXPANDER,
  type AndesRecurrenceExpander,
  type AndesRecurrenceRule,
} from '../recurrence-picker';

/*
 * The model of the event calendar, as pure functions: how events become occurrences in a
 * window, how occurrences are laid out in a row of days or a column of hours, and how a view
 * moves and is named. Nothing here touches the DOM or Angular, so every rule has a spec.
 *
 * Every date is local. Days are compared by their local year, month and day, and shifted with
 * the `Date` constructor, never by adding 24 hours, so daylight-saving changes cannot move an
 * event to the wrong day.
 */

/** The views of the event calendar. `days` is the hours of a few days from the date (`dayCount`). */
export type AndesEventCalendarView =
  'month' | 'week' | 'day' | 'days' | 'agenda' | 'year';

/** A column of the week and day views (one per resource), or a mention of who an event is for. */
export interface AndesCalendarResource {
  readonly id: string;
  readonly label: string;
  /** A palette hue (`teal`) or any CSS color: the resource's own events default to it. */
  readonly color?: string;
  readonly disabled?: boolean;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown;
}

/** A range of hours of the day, on some weekdays (`0` Sunday; every day when left out). */
export interface AndesCalendarHours {
  /** `HH:MM`. */
  readonly from: string;
  /** `HH:MM`; `24:00` is the end of the day. */
  readonly to: string;
  readonly days?: readonly number[];
}

/** `'businessHours'`, the id of a background event, or a range of hours. */
export type AndesCalendarConstraint = string | AndesCalendarHours;

/** An event of the calendar. */
export interface AndesCalendarEvent {
  readonly id: string;
  readonly title: string;
  readonly start: Date | string | number;
  /**
   * Exclusive end. Left out, a timed event lasts one slot and an all-day event one day. For an
   * all-day event the end is rounded up to a whole day.
   */
  readonly end?: Date | string | number | undefined;
  readonly allDay?: boolean | undefined;
  /** A palette hue (`teal`) or any CSS color. */
  readonly color?: string | undefined;
  /** The resource the event belongs to; with `resources`, it picks the column. */
  readonly resourceId?: string | undefined;
  /** A disabled event is shown but cannot be moved, resized or edited. */
  readonly disabled?: boolean | undefined;
  /**
   * `background` draws the event as a tinted band under the regular events (a holiday, a closed
   * range, an availability), `inverse-background` shades everything around it. Background events
   * are never moved, resized, focused or listed.
   */
  readonly display?: 'auto' | 'background' | 'inverse-background' | undefined;
  /**
   * Where the event may be moved or resized to: `'businessHours'`, the `id` of a background event
   * (it must stay inside it), or a range of hours.
   */
  readonly constraint?: AndesCalendarConstraint | undefined;
  /** `false` keeps this event from being moved, resized or edited, even in an editable calendar. */
  readonly editable?: boolean | undefined;
  /** `false` keeps this event from being moved (it may still be resized). */
  readonly startEditable?: boolean | undefined;
  /** `false` keeps this event from being resized (it may still be moved). */
  readonly durationEditable?: boolean | undefined;
  /** `false` keeps other events from being dropped over this one, and this one from being dropped over others. */
  readonly overlap?: boolean | undefined;
  /** Repeats the event. Expanded for the visible window only; never stored. */
  readonly recurrence?: AndesRecurrenceRule | undefined;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown | undefined;
}

/** One time an event happens: the event itself, or one repeat of it. */
export interface AndesCalendarOccurrence {
  /** `id@start`, unique and stable across renders. */
  readonly key: string;
  readonly event: AndesCalendarEvent;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  readonly color: string | null;
  readonly recurring: boolean;
  readonly disabled: boolean;
}

const DAY_MS = 86_400_000;

/** The minutes a timed event lasts when it names no end. */
export const DEFAULT_SLOT_MINUTES = 30;

// --- Dates -----------------------------------------------------------------------------------

/** Whole calendar days from `a` to `b`, by local year, month and day. */
export function andesDaysBetween(a: Date, b: Date): number {
  return Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      DAY_MS,
  );
}

/** Minutes since local midnight. */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** `date` moved by whole calendar days, at the same time of day. */
export function shiftDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

/** `date` moved by whole wall-clock minutes (a local time that does not exist moves on). */
export function addMinutes(date: Date, minutes: number): Date {
  const next = new Date(date.getTime());
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

/** `date`'s day at `minutes` after local midnight. */
export function atMinutes(date: Date, minutes: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    minutes,
    0,
    0,
  );
}

/** Rounds `date` down, or to the nearest slot, to a multiple of `step` minutes of its day. */
export function snapToSlot(
  date: Date,
  step: number,
  mode: 'floor' | 'round' | 'ceil' = 'floor',
): Date {
  const minutes = minutesOfDay(date);
  const snapped =
    mode === 'round'
      ? Math.round(minutes / step) * step
      : mode === 'ceil'
        ? Math.ceil(minutes / step) * step
        : Math.floor(minutes / step) * step;
  return atMinutes(date, snapped);
}

/** The day an occurrence last touches: the day of its end, unless it ends at midnight. */
export function lastDayOf(start: Date, end: Date): Date {
  const last = new Date(end.getTime() - 1);
  return startOfDay(last.getTime() < start.getTime() ? start : last);
}

/** A local `YYYY-MM-DDTHH:MM` key for a slot, stable across renders. */
export function slotKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${toDateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** The date a `slotKey` names, or `null`. */
export function parseSlotKey(key: string): Date | null {
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(key);
  if (!parts) {
    return null;
  }
  const [year = 0, month = 0, day = 0, hours = 0, minutes = 0] = parts
    .slice(1)
    .map(Number);
  const date = new Date(2000, 0, 1, hours, minutes);
  date.setFullYear(year, month - 1, day);
  return date;
}

// --- Events to occurrences ---------------------------------------------------------------------

/** The resolved dates of an event, or `null` when its start is not a date. */
export function resolveEventTimes(
  event: AndesCalendarEvent,
  slotMinutes: number = DEFAULT_SLOT_MINUTES,
): { start: Date; end: Date; allDay: boolean } | null {
  const start = coerceDateTime(event.start);
  if (!start) {
    return null;
  }
  const given = event.end === undefined ? null : coerceDateTime(event.end);
  if (event.allDay) {
    const first = startOfDay(start);
    let end = given ? startOfDay(given) : addDays(first, 1);
    if (given && given.getTime() > end.getTime()) {
      end = addDays(end, 1);
    }
    return {
      start: first,
      end: end.getTime() <= first.getTime() ? addDays(first, 1) : end,
      allDay: true,
    };
  }
  const end =
    given && given.getTime() > start.getTime()
      ? given
      : addMinutes(start, slotMinutes);
  return { start, end, allDay: false };
}

function overlaps(start: Date, end: Date, from: Date, to: Date): boolean {
  return start.getTime() < to.getTime() && end.getTime() > from.getTime();
}

/**
 * The occurrences of `events` that touch `[from, to)`, sorted for display. A repeating event is
 * expanded with `expander` from its start; every occurrence keeps the event's duration (whole
 * days for an all-day event, the same span of time otherwise).
 */
export function andesExpandOccurrences(
  events: readonly AndesCalendarEvent[],
  from: Date,
  to: Date,
  options: {
    readonly expander?: AndesRecurrenceExpander | null;
    readonly slotMinutes?: number;
  } = {},
): AndesCalendarOccurrence[] {
  const expander = options.expander ?? ANDES_RECURRENCE_EXPANDER;
  const occurrences: AndesCalendarOccurrence[] = [];
  for (const event of events) {
    const times = resolveEventTimes(event, options.slotMinutes);
    if (!times) {
      continue;
    }
    const make = (start: Date, end: Date): AndesCalendarOccurrence => ({
      key: `${event.id}@${start.getTime()}`,
      event,
      start,
      end,
      allDay: times.allDay,
      resourceId: event.resourceId ?? null,
      color: event.color ?? null,
      recurring: !!event.recurrence,
      disabled: !!event.disabled,
    });
    if (!event.recurrence) {
      if (overlaps(times.start, times.end, from, to)) {
        occurrences.push(make(times.start, times.end));
      }
      continue;
    }
    const span = times.end.getTime() - times.start.getTime();
    const spanDays = andesDaysBetween(times.start, times.end);
    // An occurrence that began before `from` can still be running.
    const since = new Date(from.getTime() - span - DAY_MS);
    for (const start of expander.expand(
      event.recurrence,
      times.start,
      since,
      to,
    )) {
      const end = times.allDay
        ? addDays(start, Math.max(1, spanDays))
        : new Date(start.getTime() + span);
      if (overlaps(start, end, from, to)) {
        occurrences.push(make(start, end));
      }
    }
  }
  return occurrences.sort(compareOccurrences);
}

/** Display order: all-day and multi-day first, then by start, longest first, then title. */
export function compareOccurrences(
  a: AndesCalendarOccurrence,
  b: AndesCalendarOccurrence,
): number {
  const bandA = spansDays(a) ? 0 : 1;
  const bandB = spansDays(b) ? 0 : 1;
  return (
    bandA - bandB ||
    a.start.getTime() - b.start.getTime() ||
    b.end.getTime() - a.end.getTime() ||
    a.event.title.localeCompare(b.event.title) ||
    a.key.localeCompare(b.key)
  );
}

/** Whether an occurrence is drawn as a bar over days: all-day, or running past its first day. */
export function spansDays(occurrence: AndesCalendarOccurrence): boolean {
  return (
    occurrence.allDay ||
    andesDaysBetween(
      occurrence.start,
      lastDayOf(occurrence.start, occurrence.end),
    ) > 0
  );
}

/** Every day an occurrence touches, as `YYYY-MM-DD` keys. */
export function dayKeysOf(occurrence: AndesCalendarOccurrence): string[] {
  const keys: string[] = [];
  const last = lastDayOf(occurrence.start, occurrence.end);
  for (
    let day = startOfDay(occurrence.start);
    day.getTime() <= last.getTime();
    day = addDays(day, 1)
  ) {
    keys.push(toDateKey(day));
  }
  return keys;
}

/** The occurrences per day (`YYYY-MM-DD`), each listed under every day it touches. */
export function andesGroupByDay(
  occurrences: readonly AndesCalendarOccurrence[],
): Map<string, AndesCalendarOccurrence[]> {
  const days = new Map<string, AndesCalendarOccurrence[]>();
  for (const occurrence of occurrences) {
    for (const key of dayKeysOf(occurrence)) {
      const list = days.get(key);
      if (list) {
        list.push(occurrence);
      } else {
        days.set(key, [occurrence]);
      }
    }
  }
  return days;
}

// --- Layout: a row of days -------------------------------------------------------------------

/** One bar of a row of days: an occurrence over a run of columns, in a lane. */
export interface AndesCalendarSegment {
  readonly occurrence: AndesCalendarOccurrence;
  /** First column, `0`-based. */
  readonly from: number;
  /** Last column, inclusive. */
  readonly to: number;
  readonly lane: number;
  /** The occurrence began before this row. */
  readonly continuesBefore: boolean;
  /** The occurrence runs on after this row. */
  readonly continuesAfter: boolean;
}

/** The segments of a row, and how many occurrences each column hides below the last lane. */
export interface AndesCalendarRowLayout {
  readonly segments: readonly AndesCalendarSegment[];
  /** The segments drawn: lane below `lanes`. */
  readonly visible: readonly AndesCalendarSegment[];
  /** Per column: how many occurrences do not fit. */
  readonly hidden: readonly number[];
  /** The occurrences each column hides, for "+N more". */
  readonly hiddenOccurrences: readonly (readonly AndesCalendarOccurrence[])[];
  /** Lanes in use, at most `lanes`. */
  readonly lanesUsed: number;
}

/**
 * Lays occurrences over `columns` consecutive days from `rowStart`, one lane each so that
 * bars of a lane never overlap. A bar is the whole run of days of the row it covers.
 * `lanes` is how many fit; the rest are counted in `hidden` per column (`Infinity` shows all).
 */
export function andesLayoutRow(
  occurrences: readonly AndesCalendarOccurrence[],
  rowStart: Date,
  columns: number,
  lanes: number = Number.POSITIVE_INFINITY,
  compare: typeof compareOccurrences = compareOccurrences,
): AndesCalendarRowLayout {
  const rowEnd = addDays(rowStart, columns);
  const pending: AndesCalendarSegment[] = [];
  for (const occurrence of occurrences) {
    if (!overlaps(occurrence.start, occurrence.end, rowStart, rowEnd)) {
      continue;
    }
    const first = andesDaysBetween(rowStart, occurrence.start);
    const last = andesDaysBetween(
      rowStart,
      lastDayOf(occurrence.start, occurrence.end),
    );
    pending.push({
      occurrence,
      from: Math.max(0, first),
      to: Math.min(columns - 1, last),
      lane: 0,
      continuesBefore: first < 0,
      continuesAfter: last > columns - 1,
    });
  }
  pending.sort(
    (a, b) =>
      a.from - b.from ||
      b.to - b.from - (a.to - a.from) ||
      compare(a.occurrence, b.occurrence),
  );
  const laneEnds: number[] = [];
  const segments = pending.map((segment) => {
    let lane = laneEnds.findIndex((end) => end < segment.from);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(segment.to);
    } else {
      laneEnds[lane] = segment.to;
    }
    return { ...segment, lane };
  });
  const hidden = new Array<number>(columns).fill(0);
  const hiddenOccurrences: AndesCalendarOccurrence[][] = Array.from(
    { length: columns },
    () => [],
  );
  const visible: AndesCalendarSegment[] = [];
  for (const segment of segments) {
    if (segment.lane < lanes) {
      visible.push(segment);
      continue;
    }
    for (let column = segment.from; column <= segment.to; column++) {
      hidden[column] = (hidden[column] ?? 0) + 1;
      hiddenOccurrences[column]?.push(segment.occurrence);
    }
  }
  return {
    segments,
    visible,
    hidden,
    hiddenOccurrences,
    lanesUsed: Math.min(laneEnds.length, lanes),
  };
}

// --- Layout: a column of hours ---------------------------------------------------------------

/** One block of a day column: an occurrence between two times of the day, side by side with the ones it overlaps. */
export interface AndesCalendarBlock {
  readonly occurrence: AndesCalendarOccurrence;
  /** Minutes after local midnight the block starts, clamped to the visible hours. */
  readonly startMinutes: number;
  /** Minutes after local midnight the block ends. */
  readonly endMinutes: number;
  /** The share of the column's width: `column` of `columns`, from the start. */
  readonly column: number;
  readonly columns: number;
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
}

/**
 * Lays the timed occurrences that touch `day` in a column of the hours `fromMinutes` to
 * `toMinutes`. Occurrences that overlap share the width, side by side; a block shorter than
 * `minMinutes` is drawn that tall.
 */
export function andesLayoutColumn(
  occurrences: readonly AndesCalendarOccurrence[],
  day: Date,
  fromMinutes = 0,
  toMinutes = 24 * 60,
  minMinutes = 20,
  compare: typeof compareOccurrences = compareOccurrences,
): AndesCalendarBlock[] {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);
  const items = occurrences
    .filter(
      (occurrence) =>
        !occurrence.allDay &&
        overlaps(occurrence.start, occurrence.end, dayStart, dayEnd),
    )
    .map((occurrence) => {
      const before = occurrence.start.getTime() < dayStart.getTime();
      const after = occurrence.end.getTime() > dayEnd.getTime();
      const start = before ? 0 : minutesOfDay(occurrence.start);
      const end = after
        ? 24 * 60
        : Math.max(
            minutesOfDay(occurrence.end) ||
              (occurrence.end.getTime() > occurrence.start.getTime()
                ? 24 * 60
                : 0),
            start + 1,
          );
      return {
        occurrence,
        before,
        after,
        start: Math.max(start, fromMinutes),
        end: Math.min(Math.max(end, start + minMinutes), toMinutes),
      };
    })
    .filter((item) => item.end > item.start)
    .sort(
      (a, b) =>
        a.start - b.start ||
        b.end - a.end ||
        compare(a.occurrence, b.occurrence),
    );

  const blocks: AndesCalendarBlock[] = [];
  let cluster: typeof items = [];
  let clusterEnd = -1;
  const flush = () => {
    const ends: number[] = [];
    const placed = cluster.map((item) => {
      let column = ends.findIndex((end) => end <= item.start);
      if (column < 0) {
        column = ends.length;
        ends.push(item.end);
      } else {
        ends[column] = item.end;
      }
      return { item, column };
    });
    for (const { item, column } of placed) {
      blocks.push({
        occurrence: item.occurrence,
        startMinutes: item.start,
        endMinutes: item.end,
        column,
        columns: ends.length,
        continuesBefore: item.before,
        continuesAfter: item.after,
      });
    }
    cluster = [];
  };
  for (const item of items) {
    if (cluster.length && item.start >= clusterEnd) {
      flush();
      clusterEnd = -1;
    }
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.end);
  }
  flush();
  return blocks;
}

// --- Views -------------------------------------------------------------------------------------

/** The days a view shows and the span it fetches events for. */
export interface AndesCalendarRange {
  /** First day shown (local midnight). */
  readonly from: Date;
  /** Exclusive end. */
  readonly to: Date;
}

/**
 * The days of `view` around `date`. The month grid and the agenda are whole weeks of the month;
 * `week` is the week of `date`; `year` is the calendar year.
 */
export function andesRangeOfView(
  view: AndesEventCalendarView,
  date: Date,
  weekStart: AndesWeekday,
  days = 2,
): AndesCalendarRange {
  const day = startOfDay(date);
  switch (view) {
    case 'day':
      return { from: day, to: addDays(day, 1) };
    case 'days':
      return { from: day, to: addDays(day, Math.max(1, days)) };
    case 'week': {
      const from = startOfWeek(day, weekStart);
      return { from, to: addDays(from, 7) };
    }
    case 'year':
      return {
        from: startOfYear(day),
        to: new Date(day.getFullYear() + 1, 0, 1),
      };
    case 'agenda': {
      const from = startOfMonth(day);
      return { from, to: addMonths(from, 1) };
    }
    default: {
      const first = startOfMonth(day);
      const from = startOfWeek(first, weekStart);
      const last = addDays(addMonths(first, 1), -1);
      const to = addDays(startOfWeek(last, weekStart), 7);
      return { from, to };
    }
  }
}

/** `date` one step along `view`: a month, a week, a day, a month, a year. */
export function andesStepView(
  view: AndesEventCalendarView,
  date: Date,
  direction: 1 | -1,
  days = 2,
): Date {
  switch (view) {
    case 'day':
      return addDays(date, direction);
    case 'days':
      return addDays(date, Math.max(1, days) * direction);
    case 'week':
      return addDays(date, 7 * direction);
    case 'year':
      return addYears(date, direction);
    default:
      return addMonths(date, direction);
  }
}

/** The title of a period: "March 2026", "8 - 14 March 2026", "Wednesday, 11 March 2026", "2026". */
export function andesTitleOfView(
  view: AndesEventCalendarView,
  date: Date,
  weekStart: AndesWeekday,
  locale?: string,
  days = 2,
): string {
  switch (view) {
    case 'days': {
      const from = startOfDay(date);
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).formatRange(from, addDays(from, Math.max(1, days) - 1));
    }
    case 'day':
      return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(
        date,
      );
    case 'week': {
      const { from, to } = andesRangeOfView('week', date, weekStart);
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).formatRange(from, addDays(to, -1));
    }
    case 'year':
      return new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date);
    default:
      return new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
      }).format(date);
  }
}

/** The weeks of the month grid of `date`: arrays of seven local midnights. */
export function monthWeeks(date: Date, weekStart: AndesWeekday): Date[][] {
  const { from, to } = andesRangeOfView('month', date, weekStart);
  const weeks: Date[][] = [];
  for (
    let start = from;
    start.getTime() < to.getTime();
    start = addDays(start, 7)
  ) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(start, index)));
  }
  return weeks;
}

// --- Changes -----------------------------------------------------------------------------------

/**
 * What changes in an event when one of its occurrences is moved to `newStart` (and, when given,
 * `newEnd`): the event's own start and end move by the same wall-clock distance, so moving one
 * occurrence of a repeating event moves the series.
 */
export function movedEventTimes(
  occurrence: AndesCalendarOccurrence,
  newStart: Date,
  newEnd: Date,
): { start: Date; end: Date } {
  const times = resolveEventTimes(occurrence.event) ?? {
    start: occurrence.start,
    end: occurrence.end,
  };
  if (occurrence.allDay) {
    const shift = andesDaysBetween(occurrence.start, newStart);
    const length = Math.max(1, andesDaysBetween(newStart, newEnd));
    const start = addDays(times.start, shift);
    return { start, end: addDays(start, length) };
  }
  const days = andesDaysBetween(occurrence.start, newStart);
  const minutes = minutesOfDay(newStart) - minutesOfDay(occurrence.start);
  const start = addMinutes(shiftDays(times.start, days), minutes);
  return {
    start,
    end: new Date(start.getTime() + (newEnd.getTime() - newStart.getTime())),
  };
}
