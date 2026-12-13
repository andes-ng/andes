import { ANDES_PALETTE_COLORS } from '../palette';

/**
 * The themed CSS value for a palette name, or `undefined` for anything else. Components feed
 * the result through the same inline custom property they use for an arbitrary CSS color, so
 * a palette hue gets exactly the auto-contrast treatment a hex color does.
 */
export function resolvePaletteColor(color: string): string | undefined {
  return (ANDES_PALETTE_COLORS as readonly string[]).includes(color)
    ? `var(--_andes-palette-${color})`
    : undefined;
}
