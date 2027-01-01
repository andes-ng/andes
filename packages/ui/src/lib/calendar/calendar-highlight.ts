import {
  addDays,
  addMonths,
  coerceDate,
  endOfMonth,
  normalizeRange,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toOpenDateRange,
  type AndesDateRange,
  type AndesOpenDateRange,
  type AndesWeekday,
} from '../date-utils';

/*
 * What lets `AndesCalendar` work in navigator mode, the small calendar beside a bigger view (a
 * schedule, an agenda): the days the big view shows are highlighted, and the date it shows is
 * the calendar's `date`, two-way. These are the pure parts; the calendar wires them in.
 */

/**
 * What `AndesCalendar`'s `highlight` input takes: the days the other view shows. A keyword
 * follows the calendar's `date` (`day` the day itself, `week` its week, `month` its month),
 * and a range is shown as given.
 */
export type AndesCalendarHighlight =
  'day' | 'week' | 'month' | AndesDateRange | AndesOpenDateRange | null;

/** First and last day (both inclusive, local midnights) of a run of days. */
export interface AndesCalendarSpan {
  readonly start: Date;
  readonly end: Date;
}

/**
 * The first and last day (inclusive, local midnights) that `highlight` marks around `date`, or
 * `null` when nothing is marked: no keyword target (`date` is `null`), or a range with no end.
 */
export function andesResolveHighlight(
  highlight: AndesCalendarHighlight | undefined,
  date: Date | null,
  weekStartsOn: AndesWeekday,
): AndesCalendarSpan | null {
  if (!highlight) {
    return null;
  }
  if (typeof highlight === 'string') {
    const day = coerceDate(date);
    if (!day) {
      return null;
    }
    switch (highlight) {
      case 'day':
        return { start: startOfDay(day), end: startOfDay(day) };
      case 'week': {
        const start = startOfWeek(day, weekStartsOn);
        return { start, end: addDays(start, 6) };
      }
      default:
        return { start: startOfMonth(day), end: endOfMonth(day) };
    }
  }
  const open = toOpenDateRange(highlight);
  if (!open?.start || !open.end) {
    return null;
  }
  const { start, end } = normalizeRange({ start: open.start, end: open.end });
  return end ? { start: startOfDay(start), end: startOfDay(end) } : null;
}

/**
 * The date the calendar in navigator mode moves to when the view it follows steps a `unit` from `date`: a
 * view bound to the same `date` needs no code for it, this is for
 * an application that steps the view itself.
 */
export function andesStepNavigatorDate(
  date: Date,
  unit: 'day' | 'week' | 'month',
  direction: 1 | -1,
): Date {
  switch (unit) {
    case 'day':
      return addDays(date, direction);
    case 'week':
      return addDays(date, 7 * direction);
    default:
      return addMonths(date, direction);
  }
}
