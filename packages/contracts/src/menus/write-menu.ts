import { z } from 'zod';
import { Id, optionalText } from '../common/index.js';

const MenuTitle = z.string().trim().min(1).max(120);

export const CreateMenuCommand = z.object({ name: MenuTitle, description: optionalText(1000) });
export type CreateMenuCommand = z.infer<typeof CreateMenuCommand>;

export const UpdateMenuCommand = z.object({
  name: MenuTitle.optional(),
  description: optionalText(1000).optional(),
  isPublic: z.boolean().optional(),
});
export type UpdateMenuCommand = z.infer<typeof UpdateMenuCommand>;

/** The dishes on a menu, in order. A menu groups them by course itself. */
export const SaveMenuDishesCommand = z.object({
  dishIds: z
    .array(Id)
    .max(200)
    .refine((ids) => new Set(ids).size === ids.length, { error: 'A dish can only be on a menu once' }),
});
export type SaveMenuDishesCommand = z.infer<typeof SaveMenuDishesCommand>;
