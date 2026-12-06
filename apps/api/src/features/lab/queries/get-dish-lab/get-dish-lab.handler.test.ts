import { describe, expect, it } from 'vitest';
import { verdictsByIngredient } from './get-dish-lab.handler.js';

describe('verdictsByIngredient', () => {
  it('groups the latest word on each product by ingredient, sorted by name', () => {
    const row = { dishId: 1, ean: '111', label: 'Mutti', verdict: 'good' as const, cookedAt: '2026-12-01' };

    const groups = verdictsByIngredient(
      [
        { ...row, ingredientId: 2 },
        { ...row, ingredientId: 1, ean: '222', label: 'Cheap', verdict: 'avoid' },
        { ...row, ingredientId: 2, ean: '333', label: 'Cirio', verdict: 'okay' },
      ],
      new Map([
        [1, 'Butter'],
        [2, 'Tomatoes'],
      ]),
    );

    expect(groups.map((group) => [group.ingredientName, group.products.map((product) => product.label)])).toEqual([
      ['Butter', ['Cheap']],
      ['Tomatoes', ['Mutti', 'Cirio']],
    ]);
  });
});
