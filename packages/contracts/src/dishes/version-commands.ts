import { z } from 'zod';
import { VersionStatus } from '../cookbook/index.js';

const VersionTitle = z.string().trim().min(1).max(120);

export const UpdateVersionCommand = z.object({
  name: VersionTitle.optional(),
  instructions: z.string().max(20_000).optional(),
  servings: z.coerce.number().int().positive().max(1000).nullable().optional(),
  status: VersionStatus.optional(),
});
export type UpdateVersionCommand = z.infer<typeof UpdateVersionCommand>;

export const CreateVariationCommand = z.object({ name: VersionTitle.optional() });
export type CreateVariationCommand = z.infer<typeof CreateVariationCommand>;
