import { z } from 'zod';
import { Id } from '../common/index.js';
import { DishKind } from '../cookbook/index.js';

export const DishListItem = z.object({
  id: Id,
  name: z.string(),
  description: z.string().nullable(),
  kind: DishKind,
  mainVersionId: Id.nullable(),
  mainVersionName: z.string().nullable(),
  versionCount: z.number().int(),
});
export type DishListItem = z.infer<typeof DishListItem>;
