import { describe, expect, it } from 'vitest';
import { GraphBuilder, ing, item } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { toPlanReviews } from './plan-reviews.js';

describe('toPlanReviews', () => {
  const b = new GraphBuilder()
    .ingredient(1, 'Tomatoes', { ean: '111' })
    .ingredient(2, 'Basil')
    .dish(10, 'Pasta', [item(ing(1), 400, 'g'), item(ing(2))], { servings: 2 });
  const versionId = b.graph.dishes.get(10)!.mainVersionId!;
  const planned = [{ dishId: 10, name: 'Pasta', portions: 2 }];

  it('lists a dish not yet reviewed with the ingredients it uses and their linked products', () => {
    const [review] = toPlanReviews(b.graph, planned, [], []);

    expect(review).toMatchObject({ dishId: 10, isReviewed: false, rating: null });
    expect(review!.ingredients.map((ingredient) => [ingredient.name, ingredient.linked])).toEqual([
      ['Basil', []],
      ['Tomatoes', [{ ean: '111', label: '111' }]],
    ]);
  });

  it('shows what the cook said this time and before', () => {
    const reviews = [
      {
        id: 5,
        versionId,
        rating: 4.25,
        notes: 'Good',
        products: [{ ingredientId: 1, ean: '111', label: 'Mutti', verdict: 'good' as const }],
      },
    ];
    const earlier = [{ dishId: 10, ingredientId: 1, ean: '222', label: 'Cheap', verdict: 'avoid' as const, cookedAt: '2026-11-01' }];

    const [review] = toPlanReviews(b.graph, planned, reviews, earlier);

    expect(review).toMatchObject({ isReviewed: true, rating: 4.25, notes: 'Good' });
    expect(review!.ingredients[1]).toMatchObject({
      used: { ean: '111', label: 'Mutti', verdict: 'good' },
      earlier: [{ ean: '222', label: 'Cheap', verdict: 'avoid' }],
    });
  });
});
