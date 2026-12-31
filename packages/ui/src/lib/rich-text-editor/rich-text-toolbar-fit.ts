/** The measured controls of a toolbar, as one row of groups. */
export interface AndesRichTextToolbarMeasure {
  /** The widths of the controls of each group, in order. */
  readonly groups: readonly (readonly number[])[];
  /** The space between two controls of a group. */
  readonly gap: number;
  /** The space a group adds before its first control, where its separator is drawn. */
  readonly separator: number;
}

/**
 * How many controls, counted in order across the groups, one row of `available` pixels holds.
 * When they do not all fit, the row also needs `more` pixels for the button that opens the rest.
 * A row that has not been laid out yet (no width) holds everything.
 */
export function andesRichTextToolbarFit(
  { groups, gap, separator }: AndesRichTextToolbarMeasure,
  available: number,
  more: number,
): number {
  const ends: number[] = [];
  let used = 0;
  groups.forEach((group, g) => {
    group.forEach((width, i) => {
      used += width + (i > 0 ? gap : g > 0 ? separator : 0);
      ends.push(used);
    });
  });
  if (available <= 0 || used <= available) return ends.length;
  const room = available - more - separator;
  return ends.filter((end) => end <= room).length;
}
