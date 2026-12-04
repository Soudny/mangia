import { describe, expect, it } from 'vitest';
import { AppError } from '../../../shared/errors/app-error.js';
import { givenNames, ingredientChanges, needsTranslation } from './ingredient-changes.js';

const BOTH = { nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' };

describe('ingredientChanges', () => {
  it('writes the changes, a name cleared to be worked out again', () => {
    const changes = ingredientChanges(BOTH, { nameHr: 'Maslac od kikirikija', nameEn: null });
    expect(changes).toEqual({ nameHr: 'Maslac od kikirikija', nameEn: null });
    expect(needsTranslation(changes)).toBe(true);
    expect(givenNames(changes)).toEqual(['Maslac od kikirikija']);
  });

  it('keeps the other name when one changes', () => {
    const changes = ingredientChanges(BOTH, { nameEn: 'Smooth peanut butter', isStaple: true });
    expect(changes).toEqual({ nameEn: 'Smooth peanut butter', isStaple: true });
    expect(needsTranslation(changes)).toBe(false);
  });

  it('refuses to leave it without a name', () => {
    expect(() => ingredientChanges({ nameHr: null, nameEn: 'Pesto' }, { nameEn: null })).toThrow(AppError);
  });
});
