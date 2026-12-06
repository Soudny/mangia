import type { DishLabDetails, ProductVerdict } from '@mangia/contracts/lab';

export type JudgedInDish = DishLabDetails['verdicts'][number]['products'];

/** How products worked in the dish, by the ingredient they were used for. */
export const verdictsByIngredient = (lab: DishLabDetails | undefined): ReadonlyMap<number, JudgedInDish> =>
  new Map((lab?.verdicts ?? []).map((ingredient) => [ingredient.ingredientId, ingredient.products]));

const ORDER: Record<ProductVerdict, number> = { good: 0, okay: 1, avoid: 2 };

/** The verdicts given, each once, best first. */
export const verdictsGiven = (products: JudgedInDish): ProductVerdict[] =>
  [...new Set(products.flatMap((product) => (product.verdict ? [product.verdict] : [])))].sort((a, b) => ORDER[a] - ORDER[b]);
