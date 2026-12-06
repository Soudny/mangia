import { describe, expect, it } from 'vitest';
import { verdictsByIngredient, verdictsGiven } from './ingredient-verdicts';

describe('ingredient verdicts', () => {
  const product = { ean: '111', label: 'Mutti', verdict: 'avoid' as const, cookedAt: '2026-12-01' };

  it('lists each verdict given once, best first', () => {
    expect(verdictsGiven([product, { ...product, ean: '222', verdict: 'good' }, { ...product, ean: '333' }])).toEqual(['good', 'avoid']);
    expect(verdictsGiven([{ ...product, verdict: null }])).toEqual([]);
  });

  it('finds them by ingredient, and nothing while the lab is loading', () => {
    const lab = {
      dishId: 1,
      dishName: 'Pasta',
      reviews: [],
      verdicts: [{ ingredientId: 7, ingredientName: 'Tomatoes', products: [product] }],
    };

    expect(verdictsByIngredient(lab).get(7)).toEqual([product]);
    expect(verdictsByIngredient(undefined).size).toBe(0);
  });
});
