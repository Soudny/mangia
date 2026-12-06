import { describe, expect, it } from 'vitest';
import { markTone, verdictsByIngredient, verdictSections } from './ingredient-verdicts';

describe('ingredient verdicts', () => {
  const product = { ean: '111', label: 'Mutti', verdict: 'avoid' as const, cookedAt: '2026-12-01' };

  it('sorts the products into sections by verdict, working well first', () => {
    const sections = verdictSections([
      product,
      { ...product, ean: '222', label: 'Cirio', verdict: 'good' },
      { ...product, ean: '333', label: 'Podravka', verdict: 'avoid' },
      { ...product, ean: '444', verdict: null },
    ]);

    expect(sections).toEqual([
      { verdict: 'good', labels: ['Cirio'] },
      { verdict: 'avoid', labels: ['Mutti', 'Podravka'] },
    ]);
  });

  it('warns first, then cheers, else stays neutral', () => {
    expect(markTone([{ verdict: 'good' }, { verdict: 'avoid' }])).toBe('avoid');
    expect(markTone([{ verdict: 'okay' }, { verdict: 'good' }])).toBe('good');
    expect(markTone([{ verdict: 'okay' }])).toBe('okay');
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
