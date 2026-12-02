import { z } from 'zod';
import { Id } from '../common/index.js';

export const MenuListItem = z.object({
  id: Id,
  name: z.string(),
  description: z.string().nullable(),
  isPublic: z.boolean(),
  publicSlug: z.string(),
  dishCount: z.number().int(),
  newOrderCount: z.number().int(),
});
export type MenuListItem = z.infer<typeof MenuListItem>;

export const MenuDish = z.object({ id: Id, name: z.string(), description: z.string().nullable() });
export type MenuDish = z.infer<typeof MenuDish>;

export const MenuDetails = MenuListItem.extend({
  sections: z.array(z.object({ id: Id, name: z.string(), dishes: z.array(MenuDish) })),
  unsectioned: z.array(MenuDish),
});
export type MenuDetails = z.infer<typeof MenuDetails>;
