import type { IngredientListItem } from '@mangia/contracts/ingredients';
import type { PantryDetails } from '@mangia/contracts/plan';

export function pantryIngredients(ingredients: readonly IngredientListItem[], filter: string): IngredientListItem[] {
  const needle = filter.trim().toLowerCase();
  return ingredients
    .filter((ingredient) => !ingredient.isStaple && (!needle || ingredient.name.toLowerCase().includes(needle)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const staples = (ingredients: readonly IngredientListItem[]): IngredientListItem[] =>
  ingredients.filter((ingredient) => ingredient.isStaple);

const sortedIds = (ids: readonly number[]) => [...ids].sort((a, b) => a - b).join(',');

export const pantryVersion = (pantry: PantryDetails): string => `${sortedIds(pantry.ingredientIds)}|${sortedIds(pantry.componentIds)}`;
