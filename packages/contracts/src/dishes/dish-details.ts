import { z } from 'zod';
import { Id, IsoDateTime } from '../common/index.js';
import { DishName, VersionStatus } from '../cookbook/index.js';
import { DishListItem } from './dish-list-item.js';

export const VersionListItem = z.object({
  id: Id,
  name: z.string(),
  status: VersionStatus,
  servings: z.number().int().nullable(),
  /** How long before it is eaten or used it has to be made, or null when it can be cooked right before. */
  makeAheadMinutes: z.number().int().nullable(),
  parentVersionId: Id.nullable(),
  isMain: z.boolean(),
  createdAt: IsoDateTime,
});
export type VersionListItem = z.infer<typeof VersionListItem>;

export const DishDetails = DishListItem.extend({
  versions: z.array(VersionListItem),
  usedBy: z.array(DishName),
});
export type DishDetails = z.infer<typeof DishDetails>;
