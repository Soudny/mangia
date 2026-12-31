import { z } from 'zod';

/** Where in the store an ingredient is found, in the order a shopper usually walks past: frozen goes in the cart late. */
export const INGREDIENT_CATEGORIES = [
  'produce',
  'bakery',
  'meat',
  'fish',
  'deli',
  'dairy',
  'grains',
  'baking',
  'canned',
  'sauces',
  'spices',
  'snacks',
  'drinks',
  'frozen',
  'other',
] as const;
export const IngredientCategory = z.enum(INGREDIENT_CATEGORIES);
export type IngredientCategory = z.infer<typeof IngredientCategory>;

type Categorised = { category: IngredientCategory | null };

/** Groups items by where they are in the store; items not sorted yet come last under `null`. Keeps each group's order. */
export function groupByCategory<T extends Categorised>(items: readonly T[]): { category: IngredientCategory | null; items: T[] }[] {
  const order: (IngredientCategory | null)[] = [...INGREDIENT_CATEGORIES, null];
  return order
    .map((category) => ({ category, items: items.filter((item) => item.category === category) }))
    .filter((group) => group.items.length > 0);
}
