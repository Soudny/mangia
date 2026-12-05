import { ingredientNames, type IngredientListItem } from '@mangia/contracts/ingredients';

/** The ingredients whose name in any language, or linked product, contains the filter. */
export function filterIngredients(ingredients: readonly IngredientListItem[], filter: string): readonly IngredientListItem[] {
  const needle = filter.trim().toLowerCase();
  if (!needle) return ingredients;
  return ingredients.filter((ingredient) =>
    [...ingredientNames(ingredient), ...ingredient.products.map((product) => product.label)].join(' ').toLowerCase().includes(needle),
  );
}
