import type { VersionListItem } from '@mangia/contracts/dishes';
import type { variants } from '../../shared/db/schema.js';

export const toVersionListItem = (version: typeof variants.$inferSelect, mainVersionId: number | null): VersionListItem => ({
  id: version.id,
  name: version.name,
  status: version.status,
  servings: version.servings,
  makeAheadMinutes: version.makeAheadMinutes,
  parentVersionId: version.parentVariantId,
  isMain: version.id === mainVersionId,
  createdAt: version.createdAt.toISOString(),
});
