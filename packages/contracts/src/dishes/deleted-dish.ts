import { z } from 'zod';
import { IsoDateTime } from '../common/index.js';
import { DishKind } from '../cookbook/index.js';
import { SourceUrl } from './recipe-source.js';

/** A dish the cook deleted that had been read from a link, and why they deleted it, if they said. */
export const DeletedDish = z.object({
  name: z.string(),
  kind: DishKind,
  reason: z.string().nullable(),
  deletedAt: IsoDateTime,
});
export type DeletedDish = z.infer<typeof DeletedDish>;

/** The dishes the cook read from a link and later deleted, newest first. */
export const SourceDeletionsQuery = z.object({ url: SourceUrl });
export type SourceDeletionsQuery = z.infer<typeof SourceDeletionsQuery>;
