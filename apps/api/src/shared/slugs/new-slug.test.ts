import { describe, expect, it } from 'vitest';
import { Slug } from '@mangia/contracts/menus';
import { newSlug, SLUG_ALPHABET } from './new-slug.js';

const isSlug = (value: string) => Slug.safeParse(value).success;

describe('newSlug', () => {
  it('makes 10 characters from the unambiguous alphabet', () => {
    for (let index = 0; index < 200; index++) {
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

  it('matches the public slug contract and nothing else', () => {
    expect(isSlug('abc')).toBe(false);
    expect(isSlug('0123456789')).toBe(false);
    expect(isSlug('ABCDEFGHJK')).toBe(false);
  });
});
