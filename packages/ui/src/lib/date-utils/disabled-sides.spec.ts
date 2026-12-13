import { coerceDisabledSides } from './disabled-sides';

describe('coerceDisabledSides', () => {
  it('reads a [start, end] pair, each side through booleanAttribute', () => {
    expect(coerceDisabledSides(['true', ''])).toEqual([true, true]);
    expect(coerceDisabledSides([false, 'false'])).toEqual([false, false]);
  });

  it('reads a bare attribute as disabled on both sides', () => {
    expect(coerceDisabledSides('')).toBe(true);
  });

  it('reads a missing value as enabled', () => {
    expect(coerceDisabledSides(null)).toBe(false);
  });
});
