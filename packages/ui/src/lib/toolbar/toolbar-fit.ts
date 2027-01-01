/** One control of a toolbar, as measured in the row. */
export interface AndesToolbarControlMeasure {
  readonly width: number;
  /** A pinned control stays in the row whatever its width. */
  readonly pinned: boolean;
}

/** The measured controls of a toolbar, as one row of groups. */
export interface AndesToolbarMeasure {
  readonly groups: readonly (readonly AndesToolbarControlMeasure[])[];
  /** The space between two controls of a group. */
  readonly gap: number;
  /** The space a group adds before its first control, where its separator is drawn. */
  readonly separator: number;
}

/**
 * Which controls, counted in order across the groups, leave a row of `available` pixels. When they
 * do not all fit, the row also needs `more` pixels for the button that opens the rest; pinned
 * controls take their room first, and the others stay in order for as long as they fit. A row that
 * has not been laid out yet (no width) holds everything.
 */
export function andesToolbarFit(
  { groups, gap, separator }: AndesToolbarMeasure,
  available: number,
  more: number,
): boolean[] {
  const controls = groups.flatMap((group, index) =>
    group.map((control) => ({ ...control, group: index })),
  );
  const widthOf = (shown: readonly boolean[]): number => {
    let total = 0;
    let previous = -1;
    controls.forEach((control, i) => {
      if (!shown[i]) return;
      if (previous !== -1) {
        total += control.group === previous ? gap : separator;
      }
      total += control.width;
      previous = control.group;
    });
    return total;
  };
  const all = controls.map(() => true);
  if (available <= 0 || widthOf(all) <= available) {
    return controls.map(() => false);
  }
  const room = available - more - separator;
  const shown = controls.map((control) => control.pinned);
  for (const [i, control] of controls.entries()) {
    if (control.pinned) continue;
    shown[i] = true;
    if (widthOf(shown) > room) {
      shown[i] = false;
      break;
    }
  }
  return shown.map((visible) => !visible);
}
