import { z } from 'zod';
import { Id, IsoDate } from '../common/index.js';
import { NamedRef, Ref } from '../cookbook/index.js';

const Rating = z.coerce
  .number()
  .int()
  .min(1)
  .max(5)
  .nullish()
  .transform((value) => value ?? null);

export const Notes = z
  .string()
  .trim()
  .max(5000)
  .nullish()
  .transform((value) => (value === undefined || value === '' ? null : value));

export const CreateCookLogCommand = z.object({
  versionId: Id,
  cookedAt: IsoDate,
  rating: Rating,
  notes: Notes,
  choices: z
    .array(z.object({ slotName: z.string().trim().min(1).max(60), ref: Ref }))
    .max(50)
    .default([]),
});
export type CreateCookLogCommand = z.infer<typeof CreateCookLogCommand>;

export const UpdateCookLogCommand = z.object({
  cookedAt: IsoDate.optional(),
  rating: Rating.optional(),
  notes: Notes.optional(),
});
export type UpdateCookLogCommand = z.infer<typeof UpdateCookLogCommand>;

export const ListCookLogsQuery = z.object({ limit: z.coerce.number().int().min(1).max(200).default(30) });
export type ListCookLogsQuery = z.infer<typeof ListCookLogsQuery>;

export const ChoiceSnapshot = z.object({ slotName: z.string(), ref: NamedRef });
export type ChoiceSnapshot = z.infer<typeof ChoiceSnapshot>;

export const CookLogDetails = z.object({
  id: Id,
  dishId: Id,
  dishName: z.string(),
  versionId: Id,
  versionName: z.string(),
  cookedAt: IsoDate,
  rating: z.number().int().nullable(),
  notes: z.string().nullable(),
  choices: z.array(ChoiceSnapshot),
});
export type CookLogDetails = z.infer<typeof CookLogDetails>;
