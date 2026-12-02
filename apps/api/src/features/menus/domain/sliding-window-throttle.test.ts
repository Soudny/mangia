import { describe, expect, it } from 'vitest';
import { SlidingWindowThrottle } from './sliding-window-throttle.js';

describe('SlidingWindowThrottle', () => {
  it('allows up to the limit within the window, per key', () => {
    let now = 0;
    const throttle = new SlidingWindowThrottle(3, 1000, () => now);
    expect([1, 2, 3].map(() => throttle.hit('ip1'))).toEqual([true, true, true]);
    expect(throttle.hit('ip1')).toBe(false);
    expect(throttle.hit('ip2')).toBe(true);
    now = 999;
    expect(throttle.hit('ip1')).toBe(false);
    now = 1000;
    expect(throttle.hit('ip1')).toBe(true);
  });

  it('caps memory use', () => {
    let now = 0;
    const throttle = new SlidingWindowThrottle(1, 10, () => now, 100);
    for (let index = 0; index < 1000; index++) {
      now = index * 20;
      throttle.hit(`ip${String(index)}`);
    }
    expect((throttle as unknown as { hits: Map<string, number[]> }).hits.size).toBeLessThanOrEqual(100);
  });
});
