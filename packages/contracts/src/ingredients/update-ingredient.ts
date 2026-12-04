import { z } from 'zod';
import { IngredientName } from './ingredient-names.js';

/** Changes an ingredient. A new name without its translations has them worked out again. */
export const UpdateIngredientCommand = z.object({
  name: IngredientName.optional(),
  nameHr: IngredientName.optional(),
  nameEn: IngredientName.optional(),
  isStaple: z.boolean().optional(),
});
export type UpdateIngredientCommand = z.infer<typeof UpdateIngredientCommand>;
