import { describe, expect, it } from 'vitest';
import type { PlanDishReview, ReviewIngredient } from '@mangia/contracts/lab';
import { draftOf, productChoices, toReviewCommand, withProduct, withVerdict } from './review-draft';

const tomatoes: ReviewIngredient = {
  ingredientId: 1,
  name: 'Tomatoes',
  linked: [
    { ean: '111', label: 'Mutti' },
    { ean: '222', label: 'Cirio' },
  ],
  used: null,
  earlier: [{ ean: '333', label: 'Cheap', verdict: 'avoid' }],
};

const review: PlanDishReview = {
  dishId: 10,
  dishName: 'Pasta',
  versionName: 'Original',
  isReviewed: false,
  rating: null,
  notes: null,
  ingredients: [tomatoes],
};

describe('review draft', () => {
  it('starts from what the cook said, and sends notes trimmed or as nothing', () => {
    const draft = draftOf({ ...review, rating: 4.5, notes: '  More salt ', ingredients: [{ ...tomatoes, used: tomatoes.earlier[0]! }] });

    expect(toReviewCommand(draft)).toEqual({
      rating: 4.5,
      notes: 'More salt',
      products: [{ ingredientId: 1, ean: '333', label: 'Cheap', verdict: 'avoid' }],
    });
    expect(toReviewCommand(draftOf(review)).notes).toBeNull();
  });

  it('starts a picked product at what was said of it before, and keeps a verdict while the product stays', () => {
    const picked = withProduct(draftOf(review), tomatoes, { ean: '333', label: 'Cheap' });
    expect(picked.used.get(1)?.verdict).toBe('avoid');

    const judged = withVerdict(withProduct(picked, tomatoes, { ean: '111', label: 'Mutti' }), 1, 'good');
    expect(withProduct(judged, tomatoes, { ean: '111', label: 'Mutti' }).used.get(1)).toEqual({
      ean: '111',
      label: 'Mutti',
      verdict: 'good',
    });
    expect(withProduct(judged, tomatoes, null).used.has(1)).toBe(false);
  });

  it('offers linked products first, then earlier and used ones, each once', () => {
    const choices = productChoices(tomatoes, { ean: '444', label: 'Found' });

    expect(choices.map((product) => product.ean)).toEqual(['111', '222', '333', '444']);
    expect(productChoices(tomatoes, { ean: '111', label: 'Mutti' })).toHaveLength(3);
  });
});
