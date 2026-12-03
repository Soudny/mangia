import { z } from 'zod';
import { Id } from '../common/index.js';
import { DishKind } from '../cookbook/index.js';

/** The ingredient a component can be bought as instead of made. */
export const StoreBoughtIngredient = z.object({ id: Id, name: z.string() });
export type StoreBoughtIngredient = z.infer<typeof StoreBoughtIngredient>;

export const DishListItem = z.object({
  id: Id,
  name: z.string(),
  description: z.string().nullable(),
  kind: DishKind,
  mainVersionId: Id.nullable(),
  mainVersionName: z.string().nullable(),
  versionCount: z.number().int(),
  storeBought: StoreBoughtIngredient.nullable(),
});
export type DishListItem = z.infer<typeof DishListItem>;
