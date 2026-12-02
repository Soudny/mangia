import { z } from 'zod';

export const IngredientName = z.string().trim().min(1).max(100);

export const CreateIngredientCommand = z.object({
  name: IngredientName,
  isStaple: z.boolean().default(false),
});
export type CreateIngredientCommand = z.infer<typeof CreateIngredientCommand>;
