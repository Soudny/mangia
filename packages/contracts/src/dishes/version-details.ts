import { z } from 'zod';
import { Id } from '../common/index.js';
import { DishKind } from '../cookbook/index.js';
import { VersionListItem } from './dish-details.js';
import { LineView } from './line.js';
import { RecipeTiming } from './timing.js';

export const VersionDetails = VersionListItem.extend({
  dishId: Id,
  dishName: z.string(),
  dishKind: DishKind,
  instructions: z.string(),
  parentVersionName: z.string().nullable(),
  lines: z.array(LineView),
  timing: RecipeTiming,
});
export type VersionDetails = z.infer<typeof VersionDetails>;
