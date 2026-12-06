import { z } from 'zod';

export const Id = z.coerce.number().int().positive().max(2_147_483_647);
export type Id = z.infer<typeof Id>;

export const IdParams = z.object({ id: Id });
export type IdParams = z.infer<typeof IdParams>;

export const CreatedId = z.object({ id: Id });
export type CreatedId = z.infer<typeof CreatedId>;

export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
export type IsoDate = z.infer<typeof IsoDate>;

export const IsoDateTime = z.string();
export type IsoDateTime = z.infer<typeof IsoDateTime>;

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => (value === undefined || value === '' ? null : value));

export const uniqueIds = (max: number) =>
  z
    .array(Id)
    .max(max)
    .transform((ids) => [...new Set(ids)]);

/** The random part of a public link (a menu's, a shared recipe's): 10 characters with no look-alikes. */
export const Slug = z.string().regex(/^[2-9a-hjkmnp-z]{10}$/);

export const SlugParams = z.object({ slug: Slug });
export type SlugParams = z.infer<typeof SlugParams>;
