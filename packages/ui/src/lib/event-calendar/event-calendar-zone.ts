/*
 * Display time zones for the event calendar, with `Intl` only.
 *
 * The grid draws "wall clock" dates: a `Date` whose local fields (year, month, day, hours,
 * minutes) are the time on the wall of the display zone. `andesToZonedWall` moves an instant to that
 * wall; `andesFromZonedWall` moves it back. Both go through the offset the zone has at that very
 * instant, so a daylight-saving change in the zone is followed, never assumed.
 *
 * One limit: a wall time that does not exist in the zone of the machine itself (the hour its own
 * clocks skip) is moved on by the `Date` constructor.
 */

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(zone: string): Intl.DateTimeFormat {
  let format = formatters.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(zone, format);
  }
  return format;
}

/** Whether `zone` is an IANA name the runtime knows. */
export function isValidTimeZone(zone: string): boolean {
  try {
    formatter(zone);
    return true;
  } catch {
    return false;
  }
}

/** The zone of the machine. */
export function systemTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * The zone to draw in: an IANA name, or `null` for the local one (`undefined`, `null`, `'local'`,
 * a name the runtime does not know, or the machine's own zone).
 */
export function andesNormalizeTimeZone(
  zone: string | null | undefined,
): string | null {
  if (!zone || zone.toLowerCase() === 'local') {
    return null;
  }
  if (!isValidTimeZone(zone)) {
    return null;
  }
  return zone === systemTimeZone() ? null : zone;
}

interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function partsAt(zone: string, time: number): Parts {
  const values: Record<string, number> = {};
  for (const part of formatter(zone).formatToParts(new Date(time))) {
    if (part.type !== 'literal') {
      values[part.type] = Number(part.value);
    }
  }
  // A formatter asked for the six fields writes the six: the zero is only for the compiler.
  const value = (type: string): number => values[type] ?? 0;
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour') % 24,
    minute: value('minute'),
    second: value('second'),
  };
}

/** The offset of `zone` from UTC at `time`, in milliseconds (positive east of Greenwich). */
export function zoneOffset(zone: string, time: number): number {
  const p = partsAt(zone, time);
  const asUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return asUtc - Math.floor(time / 1000) * 1000;
}

/** The instant `instant` as the wall clock of `zone`, in a `Date`'s local fields. */
export function andesToZonedWall(instant: Date, zone: string | null): Date {
  if (zone === null) {
    return instant;
  }
  const p = partsAt(zone, instant.getTime());
  return new Date(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
    instant.getMilliseconds(),
  );
}

/** The instant at which the wall clock of `zone` shows the local fields of `wall`. */
export function andesFromZonedWall(wall: Date, zone: string | null): Date {
  if (zone === null) {
    return wall;
  }
  const target = Date.UTC(
    wall.getFullYear(),
    wall.getMonth(),
    wall.getDate(),
    wall.getHours(),
    wall.getMinutes(),
    wall.getSeconds(),
    wall.getMilliseconds(),
  );
  // The offset is read at the target, then at the first guess: it settles in two steps, also
  // across a change of the offset. A time the zone skips takes the offset from before the gap,
  // which puts it just after the gap.
  const first = target - zoneOffset(zone, target);
  const second = target - zoneOffset(zone, first);
  const guess = second + zoneOffset(zone, second) === target ? second : first;
  return new Date(guess);
}
