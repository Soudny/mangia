import { useState } from 'react';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { filterIngredients } from '../model/filter-ingredients';

export function useIngredientFilter(ingredients: readonly IngredientListItem[]) {
  const [filter, setFilter] = useState('');
  return { filter, setFilter, shown: filterIngredients(ingredients, filter) };
}
