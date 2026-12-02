import { z } from 'zod';
import { IngredientName } from './create-ingredient.js';

export const UpdateIngredientCommand = z.object({
  name: IngredientName.optional(),
  isStaple: z.boolean().optional(),
});
export type UpdateIngredientCommand = z.infer<typeof UpdateIngredientCommand>;
