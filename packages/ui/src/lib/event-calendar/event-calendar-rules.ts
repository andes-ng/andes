import { addDays, startOfDay } from '../date-utils';
import type {
  AndesCalendarConstraint,
  AndesCalendarEvent,
  AndesCalendarHours,
  AndesCalendarOccurrence,
  AndesEventCalendarView,
} from './event-calendar-model';

/*
 * The rules of the event calendar as pure functions: business hours with several ranges, the
 * constraints an event or a selection must stay inside, overlap, and the bands that background
 * events draw. No DOM and no Angular, so each rule has a spec.
 */

/** What a move, a resize, a selection or a drop is about to do, for `eventAllow` and `selectAllow`. */
export interface AndesEventCalendarAllowInfo {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  /** What is being done. */
  readonly kind: 'move' | 'resize' | 'select' | 'drop';
  /** The event that is moved or resized, or the one a drop would create; `null` for a selection. */
  readonly event: AndesCalendarEvent | null;
}

/** `eventAllow`, `selectAllow`: say whether the range may be the target. */
export type AndesEventCalendarAllow = (
  info: AndesEventCalendarAllowInfo,
) => boolean;

/** `eventOverlap` as a function: may `moving` sit over `still`? */
export type AndesEventCalendarOverlap = (
  still: AndesCalendarEvent,
  moving: AndesCalendarEvent | null,
) => boolean;

/** A band that a background event draws in one day. */
export interface AndesEventCalendarBand {
  readonly key: string;
  readonly event: AndesCalendarEvent;
  /** Minutes from the start of the day. */
  readonly startMinutes: number;
  readonly endMinutes: number;
  readonly inverse: boolean;
}

/** Hours of the day, parsed. */
export interface AndesEventCalendarHoursRange {
  readonly from: number;
  readonly to: number;
  readonly days: readonly number[] | undefined;
}

/** `HH:MM` as minutes of the day; `null` when it is not a time. `24:00` is the end of the day. */
export function parseTime(time: string): number | null {
  const parts = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!parts) {
    return null;
  }
  const minutes = Number(parts[1]) * 60 + Number(parts[2]);
  return minutes <= 24 * 60 && Number(parts[2]) < 60 ? minutes : null;
}

/** The ranges of hours given as one, or as a list, parsed; the ones that are not times are left out. */
export function andesNormalizeHours(
  hours: AndesCalendarHours | readonly AndesCalendarHours[] | null | undefined,
): readonly AndesEventCalendarHoursRange[] {
  if (!hours) {
    return [];
  }
  const list: readonly AndesCalendarHours[] = Array.isArray(hours)
    ? hours
    : [hours as AndesCalendarHours];
  const ranges: AndesEventCalendarHoursRange[] = [];
  for (const entry of list) {
    const from = parseTime(entry.from);
    const to = parseTime(entry.to);
    if (from !== null && to !== null && to > from) {
      ranges.push({ from, to, days: entry.days });
    }
  }
  return ranges;
}

/** The business intervals of a weekday, in minutes, merged and in order. */
export function intervalsOn(
  ranges: readonly AndesEventCalendarHoursRange[],
  weekday: number,
): readonly (readonly [number, number])[] {
  const list = ranges
    .filter((range) => !range.days || range.days.includes(weekday))
    .map((range) => [range.from, range.to] as [number, number])
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const interval of list) {
    const last = merged[merged.length - 1];
    if (last && interval[0] <= last[1]) {
      last[1] = Math.max(last[1], interval[1]);
    } else {
      merged.push([...interval]);
    }
  }
  return merged;
}

/** Whether the minute `minutes` of a day of `weekday` is outside every range. */
export function isOffMinute(
  ranges: readonly AndesEventCalendarHoursRange[],
  weekday: number,
  minutes: number,
): boolean {
  return !intervalsOn(ranges, weekday).some(
    ([from, to]) => minutes >= from && minutes < to,
  );
}

function minutesIn(day: Date, time: Date, end: boolean): number {
  const next = addDays(day, 1);
  if (time.getTime() >= next.getTime()) {
    return 24 * 60;
  }
  if (time.getTime() <= day.getTime()) {
    return 0;
  }
  return end && time.getTime() === next.getTime()
    ? 24 * 60
    : time.getHours() * 60 + time.getMinutes();
}

/** The pieces `[start, end)` makes in each day it touches: the day, and the minutes it covers. */
function piecesOf(
  start: Date,
  end: Date,
): { day: Date; from: number; to: number }[] {
  const pieces: { day: Date; from: number; to: number }[] = [];
  const last = end.getTime() > start.getTime() ? end : addDays(start, 0);
  for (
    let day = startOfDay(start);
    day.getTime() < Math.max(last.getTime(), start.getTime() + 1);
    day = addDays(day, 1)
  ) {
    pieces.push({
      day,
      from: minutesIn(day, start, false),
      to: minutesIn(day, last, true),
    });
  }
  return pieces;
}

/** Whether `[start, end)` lies entirely inside the ranges (every day it touches). */
export function andesInsideHours(
  ranges: readonly AndesEventCalendarHoursRange[],
  start: Date,
  end: Date,
  allDay: boolean,
): boolean {
  if (allDay) {
    return true;
  }
  return piecesOf(start, end).every(({ day, from, to }) =>
    intervalsOn(ranges, day.getDay()).some(
      ([first, last]) => from >= first && to <= last,
    ),
  );
}

/** Whether `a` and `b` share some time. */
export function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}

/**
 * The bands the background events draw on `day`. A `background` event draws its own hours; an
 * `inverse-background` event draws what is left of the day around them. An event that names a
 * resource draws only in that resource's column (`resourceId` is `null` without resource columns).
 */
export function andesBandsOnDay(
  backgrounds: readonly AndesCalendarOccurrence[],
  day: Date,
  resourceId: string | null,
): readonly AndesEventCalendarBand[] {
  const bands: AndesEventCalendarBand[] = [];
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);
  for (const occurrence of backgrounds) {
    if (
      occurrence.resourceId &&
      resourceId !== null &&
      occurrence.resourceId !== resourceId
    ) {
      continue;
    }
    const inverse = occurrence.event.display === 'inverse-background';
    const from =
      occurrence.start.getTime() <= dayStart.getTime()
        ? 0
        : minutesIn(dayStart, occurrence.start, false);
    const touches = rangesOverlap(
      occurrence.start,
      occurrence.end,
      dayStart,
      dayEnd,
    );
    const to =
      occurrence.end.getTime() >= dayEnd.getTime()
        ? 24 * 60
        : minutesIn(dayStart, occurrence.end, true);
    const push = (start: number, end: number, suffix: string) => {
      if (end > start) {
        bands.push({
          key: `${occurrence.key}:${toKey(dayStart)}:${suffix}`,
          event: occurrence.event,
          startMinutes: start,
          endMinutes: end,
          inverse,
        });
      }
    };
    if (!inverse) {
      if (touches) {
        push(from, to, 'a');
      }
    } else if (!touches) {
      push(0, 24 * 60, 'all');
    } else {
      push(0, from, 'before');
      push(to, 24 * 60, 'after');
    }
  }
  return bands;
}

function toKey(day: Date): string {
  return `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
}

/** Whether the pieces of `[start, end)` are all covered by the (non-inverse) backgrounds that carry `id`. */
function insideBackground(
  backgrounds: readonly AndesCalendarOccurrence[],
  id: string,
  start: Date,
  end: Date,
  resourceId: string | null,
): boolean {
  const own = backgrounds.filter(
    (occurrence) =>
      occurrence.event.id === id &&
      occurrence.event.display !== 'inverse-background' &&
      (!occurrence.resourceId ||
        resourceId === null ||
        occurrence.resourceId === resourceId),
  );
  let at = start.getTime();
  const stop = end.getTime();
  const ordered = [...own].sort(
    (a, b) => a.start.getTime() - b.start.getTime(),
  );
  for (const occurrence of ordered) {
    if (occurrence.start.getTime() <= at && occurrence.end.getTime() > at) {
      at = occurrence.end.getTime();
    }
  }
  return own.length > 0 && at >= stop;
}

/** What `andesConstraintOk` reads. */
export interface AndesEventCalendarConstraintContext {
  readonly business: readonly AndesEventCalendarHoursRange[];
  readonly backgrounds: readonly AndesCalendarOccurrence[];
}

/**
 * Whether `[start, end)` satisfies `constraint`: `'businessHours'` (always true when no business
 * hours are set), the id of a background event, or a range of hours. No constraint always passes.
 */
export function andesConstraintOk(
  constraint: AndesCalendarConstraint | null | undefined,
  context: AndesEventCalendarConstraintContext,
  start: Date,
  end: Date,
  allDay: boolean,
  resourceId: string | null,
): boolean {
  if (!constraint) {
    return true;
  }
  if (typeof constraint === 'string') {
    if (constraint === 'businessHours') {
      return (
        context.business.length === 0 ||
        andesInsideHours(context.business, start, end, allDay)
      );
    }
    return insideBackground(
      context.backgrounds,
      constraint,
      start,
      end,
      resourceId,
    );
  }
  return andesInsideHours(andesNormalizeHours(constraint), start, end, allDay);
}

/**
 * Whether `[start, end)` may sit over the other `occurrences`. `moving` is the event being moved
 * (or `null` for a selection); `overlap` is the calendar-wide rule: `true`, `false` or a function
 * of the event that stays and the one that moves. An event with `overlap: false` is never covered
 * and never covers.
 */
export function andesOverlapOk(
  occurrences: readonly AndesCalendarOccurrence[],
  start: Date,
  end: Date,
  resourceId: string | null,
  moving: AndesCalendarEvent | null,
  overlap: boolean | AndesEventCalendarOverlap,
): boolean {
  for (const other of occurrences) {
    if (
      other.event.id === moving?.id ||
      other.event.display === 'background' ||
      other.event.display === 'inverse-background' ||
      !rangesOverlap(other.start, other.end, start, end) ||
      (resourceId !== null &&
        other.resourceId !== null &&
        other.resourceId !== resourceId)
    ) {
      continue;
    }
    if (other.event.overlap === false || moving?.overlap === false) {
      return false;
    }
    if (typeof overlap === 'function') {
      if (!overlap(other.event, moving)) {
        return false;
      }
    } else if (!overlap) {
      return false;
    }
  }
  return true;
}

/** The minutes an external event lasts: a number of minutes, or `HH:MM`; `fallback` when it says nothing. */
export function durationMinutes(
  duration: number | string | undefined,
  fallback: number,
): number {
  if (typeof duration === 'number') {
    return duration > 0 ? duration : fallback;
  }
  if (typeof duration === 'string') {
    const parsed = parseTime(duration);
    return parsed && parsed > 0 ? parsed : fallback;
  }
  return fallback;
}

/** `datesSet`: the days the view shows changed. */
export interface AndesEventCalendarDatesSet {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly view: AndesEventCalendarView;
  /** The title the toolbar shows for the range. */
  readonly title: string;
  /** The zone the grid is drawn in; `null` for the local one. */
  readonly timeZone: string | null;
}
