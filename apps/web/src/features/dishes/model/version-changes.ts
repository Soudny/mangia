import type { VersionStatus } from '@mangia/contracts/cookbook';
import type { UpdateVersionCommand, VersionDetails } from '@mangia/contracts/dishes';

export type VersionMeta = { name: string; status: VersionStatus; servings: string; instructions: string };

export const toVersionMeta = (version: VersionDetails): VersionMeta => ({
  name: version.name,
  status: version.status,
  servings: version.servings === null ? '' : String(version.servings),
  instructions: version.instructions,
});

export const toServings = (text: string): number | null => {
  const servings = text.trim() === '' ? null : Number(text);
  return servings && servings > 0 ? Math.round(servings) : null;
};

export const toVersionChanges = (meta: VersionMeta, currentName: string): UpdateVersionCommand => ({
  name: meta.name.trim() || currentName,
  status: meta.status,
  instructions: meta.instructions,
  servings: toServings(meta.servings),
});
