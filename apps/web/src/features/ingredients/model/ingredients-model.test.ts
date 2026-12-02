import { describe, expect, it } from 'vitest';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { filterIngredients } from './filter-ingredients';
import { findDuplicateIngredient } from './find-duplicate-ingredient';

const ingredient = (id: number, name: string, productLabel: string | null = null): IngredientListItem => ({
  id,
  name,
  isStaple: false,
  productEan: productLabel ? '123' : null,
  productLabel,
  usageCount: 0,
});

const list = [ingredient(1, 'Mozzarella'), ingredient(2, 'Basil', 'Podravka Bosiljak 10 g')];

describe('findDuplicateIngredient', () => {
  it('matches names regardless of case and surrounding spaces', () => {
    expect(findDuplicateIngredient(list, '  mozzarella ')).toBe(list[0]);
  });

  it('ignores an empty name', () => {
    expect(findDuplicateIngredient(list, '  ')).toBeUndefined();
  });
});

describe('filterIngredients', () => {
  it('matches the name or the linked product', () => {
    expect(filterIngredients(list, 'bosiljak')).toEqual([list[1]]);
  });

  it('returns everything for an empty filter', () => {
    expect(filterIngredients(list, ' ')).toBe(list);
  });
});
