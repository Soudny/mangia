import { z } from 'zod';
import { Id } from '../common/index.js';
import { Course, DishKind } from '../cookbook/index.js';
import { ImageId } from '../images/index.js';

/** The ingredient a component can be bought as instead of made. */
export const StoreBoughtIngredient = z.object({ id: Id, name: z.string() });
export type StoreBoughtIngredient = z.infer<typeof StoreBoughtIngredient>;

export const DishListItem = z.object({
  id: Id,
  name: z.string(),
  description: z.string().nullable(),
  kind: DishKind,
  /** The kind of meal a dish is; null when not set, and always for components. */
  course: Course.nullable(),
  mainVersionId: Id.nullable(),
  mainVersionName: z.string().nullable(),
  versionCount: z.number().int(),
  storeBought: StoreBoughtIngredient.nullable(),
  /** A component that can be made in advance and frozen: a cooking plan can skip making it. Always false for dishes. */
  canFreeze: z.boolean(),
  /** The dish's photo, or null. */
  imageId: ImageId.nullable(),
  /** How long before serving to start its main version, components included; 0 when it is all done at once. */
  leadMinutes: z.number().int(),
  /** The link the dish was read from (its starting point), or null when it was pasted or written. */
  sourceUrl: z.string().nullable(),
});
export type DishListItem = z.infer<typeof DishListItem>;
