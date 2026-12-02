import type { IngredientListItem } from '@mangia/contracts/ingredients';

const normalize = (name: string) => name.trim().toLowerCase();

export function findDuplicateIngredient(ingredients: readonly IngredientListItem[], name: string): IngredientListItem | undefined {
  const wanted = normalize(name);
  if (!wanted) return undefined;
  return ingredients.find((ingredient) => normalize(ingredient.name) === wanted);
}
