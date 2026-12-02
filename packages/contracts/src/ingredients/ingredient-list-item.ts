import { z } from 'zod';
import { Id } from '../common/index.js';

export const IngredientListItem = z.object({
  id: Id,
  name: z.string(),
  isStaple: z.boolean(),
  productEan: z.string().nullable(),
  productLabel: z.string().nullable(),
  usageCount: z.number().int(),
});
export type IngredientListItem = z.infer<typeof IngredientListItem>;
