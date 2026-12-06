import { describe, expect, it } from 'vitest';
import { sharedRecipeUrl } from './share-link';

describe('sharedRecipeUrl', () => {
  it('puts the slug under /r on the site', () => {
    expect(sharedRecipeUrl('abcdefghjk', 'https://mangia.eat')).toBe('https://mangia.eat/r/abcdefghjk');
  });
});
