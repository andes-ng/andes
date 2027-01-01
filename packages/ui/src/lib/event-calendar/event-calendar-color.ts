import { AndesColor } from '../color-picker';
import { ANDES_PALETTE_COLORS, AndesPaletteColor } from '../palette';

/** The light value of each palette name: what the color picker shows and offers as swatches. */
export const PALETTE_HEX: Readonly<
  Record<AndesPaletteColor, string> & Partial<Record<string, string>>
> = {
  red: '#dc2626',
  orange: '#ea580c',
  amber: '#d97706',
  yellow: '#ca8a04',
  lime: '#65a30d',
  green: '#16a34a',
  teal: '#0d9488',
  cyan: '#0891b2',
  blue: '#2563eb',
  indigo: '#4f46e5',
  purple: '#9333ea',
  magenta: '#c026d3',
  pink: '#db2777',
  volcano: '#fa541c',
  gold: '#faad14',
  geekblue: '#2f54eb',
};

/** What the picker shows for an event with no color of its own: the calendar's default blue. */
export const DEFAULT_COLOR_HEX: string = PALETTE_HEX['blue'];

/** The swatches of the palette, in order. */
export const PALETTE_SWATCHES: readonly string[] = ANDES_PALETTE_COLORS.map(
  (name) => PALETTE_HEX[name],
);

/** What the picker shows for the color of an event: the hue of a palette name, the color itself, or the default. */
export function pickerColorOf(color: string | null | undefined): string {
  return (color && PALETTE_HEX[color]) || color || DEFAULT_COLOR_HEX;
}

/** What an event stores for a color the picker gave: a palette name for a swatch, else the text. `null` for nothing. */
export function colorFromPicker(value: unknown): string | null {
  const text =
    value instanceof AndesColor
      ? value.toHex(false)
      : typeof value === 'string'
        ? value
        : '';
  if (!text) {
    return null;
  }
  const hex = text.toLowerCase();
  return (
    ANDES_PALETTE_COLORS.find((candidate) => PALETTE_HEX[candidate] === hex) ??
    text
  );
}
