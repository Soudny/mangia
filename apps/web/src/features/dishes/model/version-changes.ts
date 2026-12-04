import type { VersionStatus } from '@mangia/contracts/cookbook';
import { durationText, parseDuration, type UpdateVersionCommand, type VersionDetails } from '@mangia/contracts/dishes';

/** A version's fields as typed; `makeAhead` is a duration like "12h", empty for none. */
export type VersionMeta = { name: string; status: VersionStatus; servings: string; makeAhead: string; instructions: string };

export const toVersionMeta = (version: VersionDetails): VersionMeta => ({
  name: version.name,
  status: version.status,
  servings: version.servings === null ? '' : String(version.servings),
  makeAhead: version.makeAheadMinutes === null ? '' : durationText(version.makeAheadMinutes),
  instructions: version.instructions,
});

export const toServings = (text: string): number | null => {
  const servings = text.trim() === '' ? null : Number(text);
  return servings && servings > 0 ? Math.round(servings) : null;
};

/** A typed make-ahead: null for none, undefined when it is not a duration. */
export const toMakeAhead = (text: string): number | null | undefined => {
  if (text.trim() === '') return null;
  return parseDuration(text) ?? undefined;
};

export const toVersionChanges = (meta: VersionMeta, currentName: string): UpdateVersionCommand => ({
  name: meta.name.trim() || currentName,
  status: meta.status,
  instructions: meta.instructions,
  servings: toServings(meta.servings),
  makeAheadMinutes: toMakeAhead(meta.makeAhead) ?? null,
});
