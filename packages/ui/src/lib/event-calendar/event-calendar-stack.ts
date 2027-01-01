/**
 * How overlapping events share a column of the hours, as pure functions.
 *
 * Events that overlap in time are put in levels (side-by-side lanes): an event takes the first
 * level whose last event has ended. An event then widens through the levels to its right that
 * hold nothing overlapping it, up to the first one that does, so a long event beside two short
 * ones is as wide as the free room allows rather than a fixed share. When more than `maxStack`
 * levels would be needed, the events of the levels past it are not drawn: one "+N" tab stands for
 * them, over the hours they cover, and the rest are laid out as if they were alone.
 *
 * Nothing here touches the DOM or Angular.
 */

/** What the layout needs of an event: when it starts and ends, in minutes. */
export interface AndesStackItem {
  readonly startMinutes: number;
  readonly endMinutes: number;
}

/** Where one event sits among the events it overlaps. */
export interface AndesStackPlacement<T extends AndesStackItem> {
  readonly item: T;
  /** The level the event begins in, `0` the first (at the start edge). */
  readonly column: number;
  /** The levels of its cluster of overlapping events (after the hidden ones are left out). */
  readonly columns: number;
  /** The levels the event covers: `1`, or more when the levels to its right are free of it. */
  readonly span: number;
  /** An event that overlaps it sits in a level after its own: it is drawn under that one. */
  readonly forward: boolean;
}

/** The events a "+N" tab stands for, with the hours they cover. */
export interface AndesStackTab<T extends AndesStackItem> {
  readonly startMinutes: number;
  readonly endMinutes: number;
  readonly items: readonly T[];
}

export interface AndesStackLayout<T extends AndesStackItem> {
  readonly placements: readonly AndesStackPlacement<T>[];
  readonly tabs: readonly AndesStackTab<T>[];
}

function overlap(a: AndesStackItem, b: AndesStackItem): boolean {
  return a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;
}

/**
 * Lays `items` out in one column. `maxStack` is the most levels a cluster of overlapping events
 * may use before the rest go behind a "+N" tab (`Infinity`, or less than `1`, for no limit).
 * Placements come in start order (the longest first when two begin together).
 */
export function andesStackBlocks<T extends AndesStackItem>(
  items: readonly T[],
  maxStack = Number.POSITIVE_INFINITY,
): AndesStackLayout<T> {
  const limit =
    Number.isFinite(maxStack) && maxStack >= 1
      ? Math.floor(maxStack)
      : Number.POSITIVE_INFINITY;
  const sorted = items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        a.item.startMinutes - b.item.startMinutes ||
        b.item.endMinutes - a.item.endMinutes ||
        a.index - b.index,
    )
    .map((entry) => entry.item);

  const placements: AndesStackPlacement<T>[] = [];
  const tabs: AndesStackTab<T>[] = [];

  let cluster: T[] = [];
  let clusterEnd = Number.NEGATIVE_INFINITY;
  const flush = () => {
    if (!cluster.length) {
      return;
    }
    const ends: number[] = [];
    const placed = cluster.map((item) => {
      let level = ends.findIndex((end) => end <= item.startMinutes);
      if (level < 0) {
        level = ends.length;
        ends.push(item.endMinutes);
      } else {
        ends[level] = item.endMinutes;
      }
      return { item, level };
    });
    const visible = placed.filter((entry) => entry.level < limit);
    const hidden = placed.filter((entry) => entry.level >= limit);
    const columns = Math.min(ends.length, limit);
    for (const entry of visible) {
      let span = 1;
      let forward = false;
      for (let level = entry.level + 1; level < columns; level++) {
        const blocked = visible.some(
          (other) => other.level === level && overlap(entry.item, other.item),
        );
        if (blocked) {
          forward = true;
          break;
        }
        span++;
      }
      placements.push({
        item: entry.item,
        column: entry.level,
        columns,
        span,
        forward,
      });
    }
    if (hidden.length) {
      tabs.push({
        startMinutes: Math.min(...hidden.map((e) => e.item.startMinutes)),
        endMinutes: Math.max(...hidden.map((e) => e.item.endMinutes)),
        items: hidden.map((e) => e.item),
      });
    }
    cluster = [];
    clusterEnd = Number.NEGATIVE_INFINITY;
  };
  for (const item of sorted) {
    if (cluster.length && item.startMinutes >= clusterEnd) {
      flush();
    }
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.endMinutes);
  }
  flush();
  return { placements, tabs };
}

/** The vertical box of a block or a "+N" tab: one place for how it sits between the grid lines. */
export interface AndesBlockBox {
  /** `inset-block-start`. */
  readonly top: string;
  /** `block-size`. */
  readonly height: string;
}

/**
 * Where a span of the day sits in the column, in percent of the hours shown, less the line and the
 * air. The line of an hour is the 1px (`--_line-w`) at the top of its row, so a block starts under
 * that line with `--_gap-y` of air (2px; `--andes-event-calendar-block-gap`) and ends `--_gap-y`
 * above the line that closes it: the same air above and below, the lines of the grid whole, and a
 * slit of twice that between two blocks that follow each other.
 */
export function andesBlockBox(
  startMinutes: number,
  endMinutes: number,
  fromMinutes: number,
  toMinutes: number,
): AndesBlockBox {
  const span = Math.max(1, toMinutes - fromMinutes);
  const top = ((startMinutes - fromMinutes) / span) * 100;
  const height = ((endMinutes - startMinutes) / span) * 100;
  return {
    top: `calc(${top}% + var(--_line-w) + var(--_gap-y))`,
    height: `calc(${height}% - var(--_line-w) - 2 * var(--_gap-y))`,
  };
}
