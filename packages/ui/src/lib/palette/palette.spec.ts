import { readSource as readFileSync } from '../../testing/source-file';
import { join } from 'node:path';

import { ANDES_PALETTE_COLORS } from './palette';

const stylesheet = readFileSync(
  join(process.cwd(), 'packages/ui/src/lib/palette/palette.css'),
  'utf8',
);

const darkStart = stylesheet.indexOf(':host-context');
const light = stylesheet.slice(0, darkStart);
const dark = stylesheet.slice(darkStart);

/** The hue names a block of palette.css declares as `--_andes-palette-<name>: #rrggbb`. */
function hues(block: string): string[] {
  return [
    ...block.matchAll(/--_andes-palette-([a-z]+)\s*:\s*#[0-9a-f]{6}/g),
  ].map((match) => match[1] ?? '');
}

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

  it('has a light color in palette.css for every name, and no other', () => {
    expect(hues(light).sort()).toEqual([...ANDES_PALETTE_COLORS].sort());
  });

  it('has a dark color in palette.css for every name, and no other', () => {
    expect(hues(dark).sort()).toEqual([...ANDES_PALETTE_COLORS].sort());
  });
});
