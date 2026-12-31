import { describe, expect, it } from 'vitest';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { categoryFilters, inCategory } from './category-filter';
import { filterIngredients } from './filter-ingredients';
import { findDuplicateIngredient } from './find-duplicate-ingredient';

const ingredient = (id: number, name: string, productLabel: string | null = null, nameEn: string | null = null): IngredientListItem => ({
  id,
  name,
  nameHr: name,
  nameEn,
  isStaple: false,
  category: null,
  products: productLabel ? [{ ean: '123', label: productLabel }] : [],
  usageCount: 0,
});

const list = [
  ingredient(1, 'Mozzarella'),
  ingredient(2, 'Basil', 'Podravka Bosiljak 10 g'),
  ingredient(3, 'Kikiriki maslac', null, 'Peanut butter'),
];

describe('findDuplicateIngredient', () => {
  it('matches names regardless of case and surrounding spaces', () => {
    expect(findDuplicateIngredient(list, '  mozzarella ')).toBe(list[0]);
  });

  it('matches a translated name', () => {
    expect(findDuplicateIngredient(list, 'peanut butter')).toBe(list[2]);
  });

  it('ignores an empty name', () => {
    expect(findDuplicateIngredient(list, '  ')).toBeUndefined();
  });
});

describe('filterIngredients', () => {
  it('matches the name or the linked product', () => {
    expect(filterIngredients(list, 'bosiljak')).toEqual([list[1]]);
  });

  it('matches a name in the other language', () => {
    expect(filterIngredients(list, 'peanut')).toEqual([list[2]]);
  });

  it('returns everything for an empty filter', () => {
    expect(filterIngredients(list, ' ')).toBe(list);
  });
});

describe('category filter', () => {
  const sorted = [
    { ...ingredient(1, 'Peas'), category: 'frozen' as const },
    { ...ingredient(2, 'Mystery') },
    { ...ingredient(3, 'Basil'), category: 'produce' as const },
    { ...ingredient(4, 'Lemon'), category: 'produce' as const },
  ];

  it('offers the categories in use, in the order of the store, unsorted last', () => {
    expect(categoryFilters(sorted, 'all')).toEqual([
      { value: 'produce', count: 2 },
      { value: 'frozen', count: 1 },
      { value: 'unsorted', count: 1 },
    ]);
  });

  it('keeps the picked category once nothing is left in it', () => {
    expect(categoryFilters([], 'dairy')).toEqual([{ value: 'dairy', count: 0 }]);
  });

  it('shows one category, or those not sorted yet', () => {
    expect(inCategory(sorted, 'produce').map(({ name }) => name)).toEqual(['Basil', 'Lemon']);
    expect(inCategory(sorted, 'unsorted').map(({ name }) => name)).toEqual(['Mystery']);
    expect(inCategory(sorted, 'all')).toBe(sorted);
  });
});
