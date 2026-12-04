import { z } from 'zod';
import { Id } from '../common/index.js';

export const IngredientListItem = z.object({
  id: Id,
  name: z.string(),
  /** Null until it is translated. */
  nameHr: z.string().nullable(),
  nameEn: z.string().nullable(),
  isStaple: z.boolean(),
  productEan: z.string().nullable(),
  productLabel: z.string().nullable(),
  usageCount: z.number().int(),
});
export type IngredientListItem = z.infer<typeof IngredientListItem>;
