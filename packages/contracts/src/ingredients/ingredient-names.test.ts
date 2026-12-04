import { describe, expect, it } from 'vitest';
import { ingredientName, ingredientNames } from './ingredient-names.js';

describe('ingredientNames', () => {
  it('lists each different name once, Croatian first', () => {
    expect(ingredientNames({ nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' })).toEqual(['Kikiriki maslac', 'Peanut butter']);
    expect(ingredientNames({ nameHr: 'Mozzarella', nameEn: 'mozzarella' })).toEqual(['Mozzarella']);
  });

  it('skips missing and empty names', () => {
    expect(ingredientNames({ nameHr: null, nameEn: ' Pesto ' })).toEqual(['Pesto']);
  });
});

describe('ingredientName', () => {
  it('names it in the language asked for, else in the other one', () => {
    const peanutButter = { nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' };
    expect(ingredientName(peanutButter, 'hr')).toBe('Kikiriki maslac');
    expect(ingredientName(peanutButter, 'en')).toBe('Peanut butter');
    expect(ingredientName({ nameHr: 'Češnjak', nameEn: null }, 'en')).toBe('Češnjak');
  });
});
