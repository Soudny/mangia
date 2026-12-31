import { useState } from 'react';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { categoryFilters, inCategory, type CategoryFilter } from '../model/category-filter';
import { filterIngredients } from '../model/filter-ingredients';

export function useIngredientFilter(ingredients: readonly IngredientListItem[]) {
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  return {
    filter,
    setFilter,
    category,
    setCategory,
    categories: categoryFilters(ingredients, category),
    shown: filterIngredients(inCategory(ingredients, category), filter),
  };
}
