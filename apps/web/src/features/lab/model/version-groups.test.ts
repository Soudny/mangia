import { describe, expect, it } from 'vitest';
import type { DishReview } from '@mangia/contracts/lab';
import { versionGroups } from './version-groups';

const review = (id: number, overrides: Partial<DishReview> = {}): DishReview => ({
  id,
  cookedAt: '2026-12-06',
  versionId: 1,
  versionName: 'Original',
  rating: null,
  notes: null,
  plan: null,
  products: [],
  ...overrides,
});

const tomatoes = { ingredientId: 7, ingredientName: 'Tomatoes', ean: '111', label: 'Mutti' };

describe('versionGroups', () => {
  it('groups reviews by version, the most recently cooked first', () => {
    const groups = versionGroups([
      review(3, { versionId: 2, versionName: 'Spicy' }),
      review(2),
      review(1, { versionId: 2, versionName: 'Spicy' }),
    ]);

    expect(groups.map((group) => [group.versionName, group.reviews.map((entry) => entry.id)])).toEqual([
      ['Spicy', [3, 1]],
      ['Original', [2]],
    ]);
  });

  it('averages the rated reviews to the quarter star', () => {
    const [group] = versionGroups([review(1, { rating: 4 }), review(2, { rating: 4.5 }), review(3, { rating: 3.75 }), review(4)]);

    expect(group).toMatchObject({ rating: 4, ratedCount: 3 });
    expect(versionGroups([review(1)])[0]?.rating).toBeNull();
  });

  it('keeps the latest word on each product, by ingredient', () => {
    const [group] = versionGroups([
      review(2, { products: [{ ...tomatoes, verdict: 'avoid' }] }),
      review(1, {
        products: [
          { ...tomatoes, verdict: 'good' },
          { ...tomatoes, ingredientId: 3, ingredientName: 'Basil', verdict: null },
        ],
      }),
    ]);

    expect(group?.products.map((product) => [product.ingredientName, product.verdict])).toEqual([
      ['Basil', null],
      ['Tomatoes', 'avoid'],
    ]);
  });
});
