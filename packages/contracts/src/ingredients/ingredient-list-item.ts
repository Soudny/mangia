import { z } from 'zod';
import { Id } from '../common/index.js';
import { IngredientCategory } from './ingredient-category.js';
import { LinkedProduct } from './linked-products.js';

export const IngredientListItem = z.object({
  id: Id,
  /** Its name in the cook's language, or in the other one while it is not translated. */
  name: z.string(),
  /** At least one is known; the other is null until translated. */
  nameHr: z.string().nullable(),
  nameEn: z.string().nullable(),
  isStaple: z.boolean(),
  /** Where in the store it is found; null until worked out. */
  category: IngredientCategory.nullable(),
  /** The store products it is bought as: the one the cook prefers first, then alternatives. */
  products: z.array(LinkedProduct),
  usageCount: z.number().int(),
});
export type IngredientListItem = z.infer<typeof IngredientListItem>;
