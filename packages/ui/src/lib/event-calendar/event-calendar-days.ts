import type {
  AndesCalendarRowLayout,
  AndesCalendarSegment,
} from './event-calendar-model';

/**
 * The weekdays (`0` Sunday to `6`) to hide, cleaned up: whole numbers only, no repeats. Hiding
 * all seven days would leave nothing to show, so then none is hidden.
 */
export function andesCleanHiddenDays(
  days: readonly number[] | null | undefined,
): readonly number[] {
  const set = new Set<number>();
  for (const day of days ?? []) {
    if (Number.isInteger(day) && day >= 0 && day <= 7) {
      set.add(day % 7);
    }
  }
  return set.size >= 7 ? [] : [...set];
}

/**
 * Re-draws a layout made over seven consecutive days for the columns that are left once the
 * hidden ones are gone. `keep` lists, in order, the original columns that stay. A bar that ran
 * over hidden days shrinks to the days that remain; one that lived only on hidden days is dropped.
 */
export function andesKeepColumns(
  layout: AndesCalendarRowLayout,
  keep: readonly number[],
): AndesCalendarRowLayout {
  const place = (column: number, direction: 1 | -1): number => {
    // The first (direction 1) or last (-1) kept column at or beyond `column`; -1 when none.
    if (direction === 1) {
      return keep.findIndex((value) => value >= column);
    }
    for (let index = keep.length - 1; index >= 0; index--) {
      if ((keep[index] ?? Number.POSITIVE_INFINITY) <= column) {
        return index;
      }
    }
    return -1;
  };
  const remap = (
    list: readonly AndesCalendarSegment[],
  ): AndesCalendarSegment[] =>
    list.flatMap((segment) => {
      const from = place(segment.from, 1);
      const to = place(segment.to, -1);
      return from < 0 || to < from ? [] : [{ ...segment, from, to }];
    });
  const segments = remap(layout.segments);
  const visible = remap(layout.visible);
  return {
    segments,
    visible,
    hidden: keep.map((column) => layout.hidden[column] ?? 0),
    hiddenOccurrences: keep.map(
      (column) => layout.hiddenOccurrences[column] ?? [],
    ),
    lanesUsed: visible.reduce(
      (lanes, segment) => Math.max(lanes, segment.lane + 1),
      0,
    ),
  };
}
