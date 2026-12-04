import { describe, expect, it } from 'vitest';
import { ingredientNames } from './ingredient-names.js';

describe('ingredientNames', () => {
  it('lists each different name once, its own first', () => {
    expect(ingredientNames({ name: 'Kikiriki maslac', nameHr: 'kikiriki maslac', nameEn: 'Peanut butter' })).toEqual([
      'Kikiriki maslac',
      'Peanut butter',
    ]);
  });

  it('skips missing and empty names', () => {
    expect(ingredientNames({ name: 'Mozzarella', nameHr: null, nameEn: ' ' })).toEqual(['Mozzarella']);
  });
});
