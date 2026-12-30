import { z } from 'zod';
import { uniqueIds } from '../common/index.js';
import { VersionStatus } from '../cookbook/index.js';
import { AheadMinutes } from './timing.js';

const VersionTitle = z.string().trim().min(1).max(120);

export const UpdateVersionCommand = z.object({
  name: VersionTitle.optional(),
  instructions: z.string().max(20_000).optional(),
  servings: z.coerce.number().int().positive().max(1000).nullable().optional(),
  status: VersionStatus.optional(),
  makeAheadMinutes: AheadMinutes.nullable().optional(),
});
export type UpdateVersionCommand = z.infer<typeof UpdateVersionCommand>;

export const CreateVariationCommand = z.object({
  name: VersionTitle.optional(),
  /** Components whose lines the variation buys instead of making: each becomes its store-bought ingredient. */
  storeBoughtFor: uniqueIds(50).optional(),
  /** What the variation does differently, in the cook's words: it is created with that worked in, and named after it. */
  changes: z.string().trim().min(1).max(2000).optional(),
});
export type CreateVariationCommand = z.infer<typeof CreateVariationCommand>;
