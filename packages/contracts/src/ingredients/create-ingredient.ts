import { z } from 'zod';
import { IngredientName } from './ingredient-names.js';

/** Adds an ingredient by its name in the cook's language (the request's); the other language's name is worked out. */
export const CreateIngredientCommand = z.object({
  name: IngredientName,
  isStaple: z.boolean().default(false),
});
export type CreateIngredientCommand = z.infer<typeof CreateIngredientCommand>;
