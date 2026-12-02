import type { Ref } from '@mangia/contracts/cookbook';
import type { DishDetails, LineView, VersionDetails } from '@mangia/contracts/dishes';

export type SlotLine = Extract<LineView, { kind: 'slot' }>;

export type ChoiceValues = Record<string, string>;

export const refKey = (ref: Ref): string => `${ref.type}:${String(ref.id)}`;

export function parseRefKey(key: string): Ref | null {
  const [type, id] = key.split(':');
  if ((type !== 'ingredient' && type !== 'component') || !id) return null;
  return { type, id: Number(id) };
}

export const defaultVersionId = (dish: DishDetails | undefined): number | null =>
  dish ? (dish.mainVersionId ?? dish.versions[0]?.id ?? null) : null;

export const slotLines = (version: VersionDetails | undefined): SlotLine[] =>
  version?.lines.filter((line): line is SlotLine => line.kind === 'slot') ?? [];

export function defaultChoices(slots: readonly SlotLine[]): ChoiceValues {
  const choices: ChoiceValues = {};
  for (const slot of slots) {
    const first = slot.options.find((option) => option.tier !== 'no') ?? slot.options[0];
    if (first) choices[slot.slotName] = refKey(first.ref);
  }
  return choices;
}

export function toLoggedChoices(choices: ChoiceValues): { slotName: string; ref: Ref }[] {
  return Object.entries(choices).flatMap(([slotName, key]) => {
    const ref = parseRefKey(key);
    return ref ? [{ slotName, ref }] : [];
  });
}
