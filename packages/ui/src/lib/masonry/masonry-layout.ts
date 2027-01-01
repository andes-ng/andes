import { numberAttribute } from '@angular/core';

/** Pure placement maths for the masonry; no DOM, so every rule can be tested directly. */

export type AndesMasonryBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

/** Smallest viewport width, in pixels, at which each breakpoint starts. */
export const ANDES_MASONRY_BREAKPOINTS: Record<AndesMasonryBreakpoint, number> =
  {
    xs: 0,
    sm: 576,
    md: 768,
    lg: 992,
    xl: 1200,
    xxl: 1600,
  };

export const ANDES_MASONRY_BREAKPOINT_ORDER: readonly AndesMasonryBreakpoint[] =
  ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];

export type AndesMasonryResponsive<T> =
  T | Partial<Record<AndesMasonryBreakpoint, T>>;

export function andesMasonryBreakpoint(width: number): AndesMasonryBreakpoint {
  let current: AndesMasonryBreakpoint = 'xs';
  for (const name of ANDES_MASONRY_BREAKPOINT_ORDER) {
    if (width >= ANDES_MASONRY_BREAKPOINTS[name]) {
      current = name;
    }
  }
  return current;
}

function isMap<T>(
  value: AndesMasonryResponsive<T>,
): value is Partial<Record<AndesMasonryBreakpoint, T>> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    ANDES_MASONRY_BREAKPOINT_ORDER.some((name) => name in value)
  );
}

/**
 * Picks the value for a breakpoint: its own entry, else the nearest smaller one, else the
 * nearest larger one (so a map that starts at `md` still has an answer on phones).
 */
export function andesMasonryResolve<T>(
  value: AndesMasonryResponsive<T>,
  breakpoint: AndesMasonryBreakpoint,
): T {
  if (!isMap(value)) {
    return value as T;
  }
  const index = ANDES_MASONRY_BREAKPOINT_ORDER.indexOf(breakpoint);
  const smaller = ANDES_MASONRY_BREAKPOINT_ORDER.slice(0, index + 1).reverse();
  const larger = ANDES_MASONRY_BREAKPOINT_ORDER.slice(index + 1);
  for (const name of [...smaller, ...larger]) {
    const found = value[name];
    if (found !== undefined) {
      return found;
    }
  }
  return undefined as T;
}

export type AndesMasonryGutter = number | [number, number];

export function andesMasonryGutterPair(
  gutter: AndesMasonryGutter | undefined,
): [number, number] {
  if (Array.isArray(gutter)) {
    return [Math.max(0, gutter[0] ?? 0), Math.max(0, gutter[1] ?? 0)];
  }
  const value = Math.max(0, gutter ?? 0);
  return [value, value];
}

/** How many columns at least `minColumnWidth` wide fit in the container; never fewer than one. */
export function andesMasonryFit(
  width: number,
  minColumnWidth: number,
  gutterX: number,
): number {
  return Math.max(
    1,
    Math.floor((width + gutterX) / (minColumnWidth + gutterX)),
  );
}

/** An input that is a number or nothing: an unset or empty attribute stays unset. */
export function andesMasonryOptionalNumber(value: unknown): number | undefined {
  return value === undefined || value === null || value === ''
    ? undefined
    : numberAttribute(value);
}

export interface AndesMasonryEntry {
  /** Identity used to remember which column an item was given. */
  id: unknown;
  height: number;
  /** Pins the item to this column (0-based). */
  column?: number | undefined;
  /** Columns the item covers, one by default. */
  span?: number | undefined;
}

/** A span the masonry can honour: a whole number from one to the column count. */
export function andesMasonrySpan(
  span: number | undefined,
  columns: number,
): number {
  return Math.min(columns, Math.max(1, Math.floor(span || 1)));
}

/** Width of an item that covers `span` columns, gutters between them included. */
export function andesMasonrySpanWidth(
  columnWidth: number,
  span: number,
  gutterX: number,
): number {
  return columnWidth * span + gutterX * (span - 1);
}

export interface AndesMasonryPlacement {
  column: number;
  x: number;
  y: number;
  width: number;
}

export interface AndesMasonryLayoutResult {
  placements: AndesMasonryPlacement[];
  /** Height of the tallest column, without the trailing gutter. */
  height: number;
  /** Column given to every entry, to be fed back in on the next pass. */
  assignments: Map<unknown, number>;
}

export interface AndesMasonryLayoutOptions {
  entries: readonly AndesMasonryEntry[];
  columns: number;
  /** Width of the container. */
  width: number;
  gutterX: number;
  gutterY: number;
  /** Columns handed out earlier; honoured unless `fresh`. */
  previous?: ReadonlyMap<unknown, number>;
  /** Recompute every column from scratch instead of keeping earlier assignments. */
  fresh?: boolean;
  /** Deal the columns left to right in source order, whatever their heights. */
  sequential?: boolean;
}

/**
 * Shortest-column-first placement. Entries are visited in source order; each goes into the
 * column that is currently shortest (the leftmost on a tie), unless it is pinned or - in the
 * stable mode - already has a column from the previous pass. `sequential` deals the columns in
 * turn instead, so what is read first is also seen first; a pinned entry does not take a turn.
 */
export function andesMasonryLayout(
  options: AndesMasonryLayoutOptions,
): AndesMasonryLayoutResult {
  const columns = Math.max(1, Math.floor(options.columns));
  const width = Math.max(0, options.width);
  const columnWidth = Math.max(
    0,
    (width - options.gutterX * (columns - 1)) / columns,
  );
  const heights = new Array<number>(columns).fill(0);
  const assignments = new Map<unknown, number>();
  const placements: AndesMasonryPlacement[] = [];
  let turn = 0;

  for (const entry of options.entries) {
    const span = andesMasonrySpan(entry.span, columns);
    // The last column an item of this width can start in.
    const last = columns - span;
    let column: number | undefined;
    if (entry.column !== undefined && Number.isFinite(entry.column)) {
      column = Math.min(last, Math.max(0, Math.floor(entry.column)));
    } else if (options.sequential) {
      column = turn > last ? 0 : turn;
      turn = (column + span) % columns;
    } else if (!options.fresh) {
      const remembered = options.previous?.get(entry.id);
      if (remembered !== undefined && remembered <= last) {
        column = remembered;
      }
    }
    column ??= shortest(heights, span);
    const top = Math.max(...heights.slice(column, column + span));
    placements.push({
      column,
      x: column * (columnWidth + options.gutterX),
      y: top,
      width: andesMasonrySpanWidth(columnWidth, span, options.gutterX),
    });
    heights.fill(
      top + Math.max(0, entry.height) + options.gutterY,
      column,
      column + span,
    );
    assignments.set(entry.id, column);
  }

  const tallest = options.entries.length
    ? Math.max(...heights) - options.gutterY
    : 0;
  return { placements, height: Math.max(0, tallest), assignments };
}

/** Where a run of `span` columns sits highest on screen, the leftmost run on a tie. */
function shortest(heights: readonly number[], span: number): number {
  let index = 0;
  let best = Math.max(...heights.slice(0, span));
  for (let i = 1; i + span <= heights.length; i++) {
    const candidate = Math.max(...heights.slice(i, i + span));
    if (candidate < best - 0.01) {
      index = i;
      best = candidate;
    }
  }
  return index;
}
