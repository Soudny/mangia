import { describe, expect, it } from 'vitest';
import { isSlug, newSlug, SLUG_ALPHABET } from './slug.js';
import { SlidingWindowThrottle } from './throttle.js';

describe('newSlug', () => {
  it('makes 10 characters from the unambiguous alphabet', () => {
    for (let i = 0; i < 200; i++) {
      const slug = newSlug();
      expect(slug).toHaveLength(10);
      expect(isSlug(slug)).toBe(true);
      expect(slug).not.toMatch(/[01ilo]/);
    }
  });

  it('uses the random source for every character', () => {
    expect(newSlug(() => 0)).toBe(SLUG_ALPHABET[0]!.repeat(10));
    expect(newSlug((max) => max - 1)).toBe(SLUG_ALPHABET.at(-1)!.repeat(10));
  });

  it('rejects other strings', () => {
    expect(isSlug('abc')).toBe(false);
    expect(isSlug('0123456789')).toBe(false);
    expect(isSlug('ABCDEFGHJK')).toBe(false);
  });
});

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
    for (let i = 0; i < 1000; i++) {
      now = i * 20;
      throttle.hit(`ip${i}`);
    }
    expect((throttle as unknown as { hits: Map<string, number[]> }).hits.size).toBeLessThanOrEqual(100);
  });
});
