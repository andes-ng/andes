import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ANDES_PALETTE_COLORS } from './palette';

const stylesheet = readFileSync(
  join(process.cwd(), 'packages/ui/src/lib/palette/palette.css'),
  'utf8',
);

/** The hue names palette.css declares as `--_andes-palette-<name>` custom properties. */
const declaredHues = [
  ...stylesheet.matchAll(/--_andes-palette-([a-z]+)\s*:\s*#[0-9a-f]{6}/g),
].map((match) => match[1]);

describe('ANDES_PALETTE_COLORS', () => {
  it('lists each hue once', () => {
    expect(new Set(ANDES_PALETTE_COLORS).size).toBe(
      ANDES_PALETTE_COLORS.length,
    );
  });

  it('names only lowercase words, so a name can end a custom property', () => {
    expect(
      ANDES_PALETTE_COLORS.filter((name) => !/^[a-z]+$/.test(name)),
    ).toEqual([]);
  });

  it('has a color for every name in palette.css', () => {
    expect([...ANDES_PALETTE_COLORS].sort()).toEqual([...declaredHues].sort());
  });
});
