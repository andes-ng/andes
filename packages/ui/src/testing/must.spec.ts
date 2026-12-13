import { describe, expect, it } from 'vitest';

import { must } from './must';

describe('must', () => {
  it('returns a value that is present, including falsy ones', () => {
    expect(must(0)).toBe(0);
    expect(must('')).toBe('');
    expect(must(false)).toBe(false);
  });

  it('fails naming what was missing when the value is undefined', () => {
    expect(() => must(undefined, 'the first row')).toThrow(
      'Expected the first row to be present, but it was undefined.',
    );
  });

  it('fails when the value is null', () => {
    expect(() => must(null)).toThrow(
      'Expected value to be present, but it was null.',
    );
  });
});
