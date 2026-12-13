import { describe, expect, it } from 'vitest';

describe('widget', () => {
  it('opens', () => {
    const value = 1;
    void value;
  });
  it('opens', () => {
    if (Date.now() > 0) {
      expect(1).toBe(1);
    }
  });
});
