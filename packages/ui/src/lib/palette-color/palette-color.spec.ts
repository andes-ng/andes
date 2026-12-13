import { ANDES_PALETTE_COLORS } from '../palette';
import { resolvePaletteColor } from './palette-color';

describe('resolvePaletteColor', () => {
  it.each(ANDES_PALETTE_COLORS)(
    'turns the palette name %s into its themed custom property',
    (name) => {
      expect(resolvePaletteColor(name)).toBe(`var(--_andes-palette-${name})`);
    },
  );

  it.each(['#2563eb', 'rgb(0, 0, 0)', 'success', ''])(
    'leaves %j to the caller as an arbitrary color',
    (value) => {
      expect(resolvePaletteColor(value)).toBeUndefined();
    },
  );

  it('matches a palette name exactly, not by case or by prefix', () => {
    expect([
      resolvePaletteColor('Red'),
      resolvePaletteColor('red '),
      resolvePaletteColor('redish'),
    ]).toEqual([undefined, undefined, undefined]);
  });
});
