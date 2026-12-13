/**
 * Named decorative hues shared by Tag, Badge and Badge ribbon - for categorizing (a project
 * label, a department, a product line) where the semantic presets (`success`, `danger`, ...)
 * would wrongly imply a status. Each name resolves to a themed `--_andes-palette-<name>`
 * custom property declared in palette.css, with its own light and dark value.
 */
export const ANDES_PALETTE_COLORS = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'purple',
  'magenta',
  'pink',
  'volcano',
  'gold',
  'geekblue',
] as const;

export type AndesPaletteColor = (typeof ANDES_PALETTE_COLORS)[number];
