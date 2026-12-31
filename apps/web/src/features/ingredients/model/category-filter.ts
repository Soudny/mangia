import { groupByCategory, type IngredientCategory, type IngredientListItem } from '@mangia/contracts/ingredients';

/** Show every ingredient, only those not sorted yet, or one category. */
export type CategoryFilter = 'all' | OfferedCategory;
type OfferedCategory = 'unsorted' | IngredientCategory;
export type CategoryCount = { value: OfferedCategory; count: number };

/** The categories worth offering, in the order of the store, with how many ingredients each has; the picked one stays. */
export function categoryFilters(ingredients: readonly IngredientListItem[], picked: CategoryFilter): CategoryCount[] {
  const filters: CategoryCount[] = groupByCategory(ingredients).map(({ category, items }) => ({
    value: category ?? 'unsorted',
    count: items.length,
  }));
  if (picked === 'all' || filters.some((filter) => filter.value === picked)) return filters;
  return [...filters, { value: picked, count: 0 }];
}

export function inCategory(ingredients: readonly IngredientListItem[], filter: CategoryFilter): readonly IngredientListItem[] {
  if (filter === 'all') return ingredients;
  const wanted = filter === 'unsorted' ? null : filter;
  return ingredients.filter((ingredient) => ingredient.category === wanted);
}
