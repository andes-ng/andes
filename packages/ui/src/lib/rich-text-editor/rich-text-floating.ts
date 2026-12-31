/** A box in the editor's own coordinates. */
export interface AndesRichTextBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface AndesRichTextFloatingPlace {
  readonly left: number;
  readonly top: number;
  readonly side: 'above' | 'below';
}

/**
 * Where the bar of a selected object goes: centred over it, or under it when there is no room
 * above, always inside `bounds` (what is visible of the editor). An object that fills the whole
 * visible height keeps the bar at the top edge.
 */
export function andesRichTextPlaceFloating(
  target: AndesRichTextBox,
  bar: { readonly width: number; readonly height: number },
  bounds: AndesRichTextBox,
  gap: number,
): AndesRichTextFloatingPlace {
  const centred = (target.left + target.right - bar.width) / 2;
  const left = Math.max(
    bounds.left,
    Math.min(centred, bounds.right - bar.width),
  );
  const above = target.top - gap - bar.height;
  if (above >= bounds.top) return { left, top: above, side: 'above' };
  const below = target.bottom + gap;
  if (below + bar.height <= bounds.bottom) {
    return { left, top: below, side: 'below' };
  }
  return { left, top: bounds.top, side: 'above' };
}
