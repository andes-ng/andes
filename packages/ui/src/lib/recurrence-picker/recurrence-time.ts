/**
 * The hours of one occurrence, such as a work shift, and what can be read off them. Pure: no
 * Angular, no component, so an application can compute the same figures the picker shows.
 */

/** Wall-clock hours as `HH:mm`. An end that is not after the start falls on the next day. */
export interface AndesRecurrenceTime {
  readonly start: string;
  readonly end: string;
  /** Minutes of rest inside the span. */
  readonly breakMinutes?: number;
}

export interface AndesRecurrenceDuration {
  /** From start to end, the break included. */
  readonly spanMinutes: number;
  readonly breakMinutes: number;
  /** The span less the break, never below zero. */
  readonly workMinutes: number;
  /** The end falls on the day after the start. */
  readonly overnight: boolean;
}

const DAY_MINUTES = 24 * 60;

/** Minutes after midnight of an `HH:mm` text, `null` when it is not a time. */
export function andesRecurrenceMinutes(text: string): number | null {
  const parts = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text);
  return parts ? Number(parts[1]) * 60 + Number(parts[2]) : null;
}

/** `null` while either end is missing or unreadable. */
export function andesRecurrenceDuration(
  time: AndesRecurrenceTime | null | undefined,
): AndesRecurrenceDuration | null {
  const start = andesRecurrenceMinutes(time?.start ?? '');
  const end = andesRecurrenceMinutes(time?.end ?? '');
  if (start === null || end === null) {
    return null;
  }
  const overnight = end <= start;
  const spanMinutes = end - start + (overnight ? DAY_MINUTES : 0);
  const breakMinutes = Math.max(0, Math.trunc(time?.breakMinutes ?? 0));
  return {
    spanMinutes,
    breakMinutes,
    workMinutes: Math.max(0, spanMinutes - breakMinutes),
    overnight,
  };
}

/** `22:00–06:00 +1`, in the locale's digits; empty while the time is incomplete. */
export function andesRecurrenceTimeText(
  time: AndesRecurrenceTime | null | undefined,
  locale?: string,
  use12Hours = false,
): string {
  const duration = andesRecurrenceDuration(time);
  if (!time || !duration) {
    return '';
  }
  const format = new Intl.DateTimeFormat(locale, {
    hour: use12Hours ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: use12Hours ? 'h12' : 'h23',
  });
  const text = (value: string) => {
    const minutes = andesRecurrenceMinutes(value) ?? 0;
    return format.format(new Date(2000, 0, 1, 0, minutes));
  };
  return `${text(time.start)}–${text(time.end)}${duration.overnight ? ' +1' : ''}`;
}
