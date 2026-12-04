import { ingredientNames, type IngredientListItem } from '@mangia/contracts/ingredients';

const normalize = (name: string) => name.trim().toLowerCase();

/** The ingredient the cook already has by this name in any language: "peanut butter" finds "Kikiriki maslac". */
export function findDuplicateIngredient(ingredients: readonly IngredientListItem[], name: string): IngredientListItem | undefined {
  const wanted = normalize(name);
  if (!wanted) return undefined;
  return ingredients.find((ingredient) => ingredientNames(ingredient).some((known) => normalize(known) === wanted));
}
