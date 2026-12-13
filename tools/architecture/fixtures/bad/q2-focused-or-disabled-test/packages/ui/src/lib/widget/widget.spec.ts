import { describe, expect, it } from 'vitest';

describe('widget', () => {
  it.only('opens', () => {
    expect(1).toBe(1);
  });
  it.skip('closes', () => {
    expect(1).toBe(1);
  });
});
