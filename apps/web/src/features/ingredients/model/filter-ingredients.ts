import type { IngredientListItem } from '@mangia/contracts/ingredients';

export function filterIngredients(ingredients: readonly IngredientListItem[], filter: string): readonly IngredientListItem[] {
  const needle = filter.trim().toLowerCase();
  if (!needle) return ingredients;
  return ingredients.filter((ingredient) => `${ingredient.name} ${ingredient.productLabel ?? ''}`.toLowerCase().includes(needle));
}
