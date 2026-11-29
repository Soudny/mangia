import { z } from 'zod';
import { idSchema } from './cookbook.js';

export const ORDER_STATUSES = ['new', 'seen', 'done'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

export const menuInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: optionalText(1000),
});
export type MenuInput = z.infer<typeof menuInputSchema>;

export const menuPatchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: optionalText(1000).optional(),
  isPublic: z.boolean().optional(),
});
export type MenuPatch = z.infer<typeof menuPatchSchema>;

/** The whole menu layout, saved at once: ordered sections, plus dishes outside any section. */
export const menuLayoutSchema = z
  .object({
    sections: z
      .array(
        z.object({
          id: idSchema.optional(),
          name: z.string().trim().min(1).max(80),
          dishIds: z.array(idSchema).max(200),
        }),
      )
      .max(30),
    unsectioned: z.array(idSchema).max(200),
  })
  .refine(
    (layout) => {
      const all = [...layout.unsectioned, ...layout.sections.flatMap((s) => s.dishIds)];
      return new Set(all).size === all.length;
    },
    { message: 'A dish can only be on a menu once' },
  );
export type MenuLayout = z.infer<typeof menuLayoutSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
export const orderListQuerySchema = z.object({ status: z.enum(ORDER_STATUSES).optional() });

export const guestOrderSchema = z.object({
  guestName: z.string().trim().min(1).max(60),
  note: optionalText(500),
  dishIds: z.array(idSchema).min(1).max(50).transform((ids) => [...new Set(ids)]),
});
export type GuestOrderInput = z.infer<typeof guestOrderSchema>;

export const slugSchema = z.string().regex(/^[2-9a-hjkmnp-z]{10}$/);

export interface MenuSummary {
  id: number;
  name: string;
  description: string | null;
  isPublic: boolean;
  publicSlug: string;
  dishCount: number;
  newOrderCount: number;
}

export interface MenuDish {
  id: number;
  name: string;
  description: string | null;
}

export interface MenuDetail extends MenuSummary {
  sections: { id: number; name: string; dishes: MenuDish[] }[];
  unsectioned: MenuDish[];
}

/** What guests see: names and descriptions only, never recipes. */
export interface PublicMenu {
  name: string;
  description: string | null;
  sections: { name: string; dishes: MenuDish[] }[];
  unsectioned: MenuDish[];
}

export interface GuestOrder {
  id: number;
  menuId: number;
  menuName: string;
  guestName: string;
  note: string | null;
  status: OrderStatus;
  createdAt: string;
  items: { dishId: number | null; dishName: string }[];
}
