import { describe, expect, it } from 'vitest';
import { ingredientChanges, needsTranslation } from './ingredient-changes.js';

describe('ingredientChanges', () => {
  it('clears the translations a new name comes without', () => {
    const changes = ingredientChanges({ name: 'Kikiriki maslac', nameEn: 'Peanut butter' });
    expect(changes).toEqual({ name: 'Kikiriki maslac', nameHr: null, nameEn: 'Peanut butter' });
    expect(needsTranslation(changes)).toBe(true);
  });

  it('keeps the translations when the name stays', () => {
    const changes = ingredientChanges({ nameHr: 'Češnjak', isStaple: true });
    expect(changes).toEqual({ nameHr: 'Češnjak', isStaple: true });
    expect(needsTranslation(changes)).toBe(false);
  });
});
