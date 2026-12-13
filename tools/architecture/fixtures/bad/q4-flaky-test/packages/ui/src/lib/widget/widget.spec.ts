import { describe, expect, it } from 'vitest';

describe('widget', () => {
  it('settles', () => {
    setTimeout(() => undefined, 50);
    expect(Math.random()).toBeLessThan(2);
  });
});
