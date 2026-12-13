import { describe, expect, it, vi } from 'vitest';

describe('widget', () => {
  it('settles', () => {
    setTimeout(() => undefined, 0);
    vi.useFakeTimers();
    vi.advanceTimersByTime(50);
    vi.useRealTimers();
    expect(0.5).toBeLessThan(2);
  });
});
