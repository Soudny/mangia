import { z } from 'zod';
import { Id } from '../common/index.js';
import { Course } from '../cookbook/index.js';
import { ImageId } from '../images/index.js';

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

export const MenuDish = z.object({
  id: Id,
  name: z.string(),
  description: z.string().nullable(),
  course: Course.nullable(),
  imageId: ImageId.nullable(),
});
export type MenuDish = z.infer<typeof MenuDish>;

/** A menu's dishes in the cook's order. Menus show them grouped by course (see `groupByCourse`). */
export const MenuDetails = MenuListItem.extend({ dishes: z.array(MenuDish) });
export type MenuDetails = z.infer<typeof MenuDetails>;
