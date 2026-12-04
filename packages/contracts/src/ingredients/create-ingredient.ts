import { z } from 'zod';
import { IngredientName } from './ingredient-names.js';

/** Adds an ingredient. Its Croatian and English names are worked out when not given. */
export const CreateIngredientCommand = z.object({
  name: IngredientName,
  nameHr: IngredientName.optional(),
  nameEn: IngredientName.optional(),
  isStaple: z.boolean().default(false),
});
export type CreateIngredientCommand = z.infer<typeof CreateIngredientCommand>;
