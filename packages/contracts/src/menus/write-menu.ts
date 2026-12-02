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

export const MenuSectionInput = z.object({
  id: Id.optional(),
  name: z.string().trim().min(1).max(80),
  dishIds: z.array(Id).max(200),
});
export type MenuSectionInput = z.infer<typeof MenuSectionInput>;

export const SaveMenuLayoutCommand = z
  .object({
    sections: z.array(MenuSectionInput).max(30),
    unsectioned: z.array(Id).max(200),
  })
  .refine(
    (layout) => {
      const all = [...layout.unsectioned, ...layout.sections.flatMap((section) => section.dishIds)];
      return new Set(all).size === all.length;
    },
    { error: 'A dish can only be on a menu once' },
  );
export type SaveMenuLayoutCommand = z.infer<typeof SaveMenuLayoutCommand>;
