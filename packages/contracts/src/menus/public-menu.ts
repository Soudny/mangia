import { z } from 'zod';
import { uniqueIds, optionalText } from '../common/index.js';
import { MenuDish } from './menu-details.js';

export { Slug, SlugParams } from '../common/index.js';

export const PublicMenu = z.object({
  name: z.string(),
  description: z.string().nullable(),
  dishes: z.array(MenuDish),
});
export type PublicMenu = z.infer<typeof PublicMenu>;

export const PlaceGuestOrderCommand = z.object({
  guestName: z.string().trim().min(1).max(60),
  note: optionalText(500),
  dishIds: uniqueIds(50).refine((ids) => ids.length > 0, 'Pick at least one dish'),
});
export type PlaceGuestOrderCommand = z.infer<typeof PlaceGuestOrderCommand>;
