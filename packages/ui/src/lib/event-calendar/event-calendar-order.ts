import {
  compareOccurrences,
  type AndesCalendarOccurrence,
} from './event-calendar-model';

/** A compare function over the occurrences of the calendar, like the one `Array.sort` takes. */
export type AndesEventCompare = (
  a: AndesCalendarOccurrence,
  b: AndesCalendarOccurrence,
) => number;

/**
 * How events are ordered within a day or a slot: a list of fields (`'start'`, `'end'`,
 * `'duration'`, `'allDay'`, `'title'`, `'id'`, or any key of the event itself), each optionally
 * prefixed with `-` for descending, or a compare function. A comma separated string is a list
 * too. Where the rule says two events are equal, the built-in order decides.
 */
export type AndesEventOrder = string | readonly string[] | AndesEventCompare;

function fieldOf(occurrence: AndesCalendarOccurrence, field: string): unknown {
  switch (field) {
    case 'start':
      return occurrence.start.getTime();
    case 'end':
      return occurrence.end.getTime();
    case 'duration':
      return occurrence.end.getTime() - occurrence.start.getTime();
    case 'allDay':
      return occurrence.allDay ? 0 : 1;
    case 'title':
      return occurrence.event.title;
    case 'id':
      return occurrence.event.id;
    default: {
      const value = (occurrence.event as unknown as Record<string, unknown>)[
        field
      ];
      return value instanceof Date ? value.getTime() : value;
    }
  }
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) {
    return 0;
  }
  if (a === undefined || a === null) {
    return 1;
  }
  if (b === undefined || b === null) {
    return -1;
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/** The compare function an `eventOrder` stands for, or `null` for the built-in order. */
export function andesEventComparator(
  order: AndesEventOrder | null | undefined,
): AndesEventCompare | null {
  if (order === null || order === undefined) {
    return null;
  }
  if (typeof order === 'function') {
    return (a, b) => order(a, b) || compareOccurrences(a, b);
  }
  const fields = (typeof order === 'string' ? order.split(',') : order)
    .map((field) => field.trim())
    .filter(Boolean);
  if (!fields.length) {
    return null;
  }
  const rules = fields.map((field) =>
    field.startsWith('-')
      ? { name: field.slice(1), sign: -1 }
      : { name: field.replace(/^\+/, ''), sign: 1 },
  );
  return (a, b) => {
    for (const rule of rules) {
      const result = compareValues(
        fieldOf(a, rule.name),
        fieldOf(b, rule.name),
      );
      if (result) {
        return result * rule.sign;
      }
    }
    return compareOccurrences(a, b);
  };
}

/** `occurrences` in the order of `order` (a copy); unchanged when there is no rule. */
export function andesOrderOccurrences(
  occurrences: readonly AndesCalendarOccurrence[],
  order: AndesEventOrder | null | undefined,
): readonly AndesCalendarOccurrence[] {
  const compare = andesEventComparator(order);
  return compare ? [...occurrences].sort(compare) : occurrences;
}
