import { z } from 'zod';
import { IngredientCategory } from './ingredient-category.js';
import { IngredientName } from './ingredient-names.js';

/**
 * Changes an ingredient. A name set to null is worked out again from the other one, so the two cannot both be null.
 */
export const UpdateIngredientCommand = z
  .object({
    nameHr: IngredientName.nullable().optional(),
    nameEn: IngredientName.nullable().optional(),
    isStaple: z.boolean().optional(),
    category: IngredientCategory.optional(),
  })
  .refine((changes) => changes.nameHr !== null || changes.nameEn !== null, { error: 'Keep one of its names', path: ['nameHr'] });
export type UpdateIngredientCommand = z.infer<typeof UpdateIngredientCommand>;
