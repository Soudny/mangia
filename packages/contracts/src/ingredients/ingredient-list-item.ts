import { z } from 'zod';
import { Id } from '../common/index.js';

export const IngredientListItem = z.object({
  id: Id,
  /** Its name in the cook's language, or in the other one while it is not translated. */
  name: z.string(),
  /** At least one is known; the other is null until translated. */
  nameHr: z.string().nullable(),
  nameEn: z.string().nullable(),
  isStaple: z.boolean(),
  productEan: z.string().nullable(),
  productLabel: z.string().nullable(),
  usageCount: z.number().int(),
});
export type IngredientListItem = z.infer<typeof IngredientListItem>;
