import type { DishName, NamedRef } from '@mangia/contracts/cookbook';
import type { AheadComponent, LineView, StoreBoughtIngredient } from '@mangia/contracts/dishes';
import type { StoreBoughtPairs } from './store-bought-pairs';

/** A component a recipe uses: a recipe of its own to make before cooking, unless it can be bought instead. */
export type Prerequisite = {
  component: DishName;
  quantity: number | null;
  unit: string | null;
  note: string | null;
  storeBought: StoreBoughtIngredient | null;
  /** How long before it is used to start making it; 0 when it is made all at once. */
  leadMinutes: number;
};

const isComponent = (ref: NamedRef) => ref.type === 'component';

/**
 * The components the recipe's lines need made, in recipe order, with how far ahead to start them (from `ahead`, the
 * version's timing). Choices are left out: they can be filled without one.
 */
export function prerequisitesOf(
  lines: readonly LineView[],
  pairs: StoreBoughtPairs,
  ahead: readonly AheadComponent[] = [],
): Prerequisite[] {
  return lines.flatMap((line) =>
    line.kind === 'item' && isComponent(line.ref)
      ? [
          {
            component: { id: line.ref.id, name: line.ref.name },
            quantity: line.quantity,
            unit: line.unit,
            note: line.note,
            storeBought: pairs.storeBoughtOf.get(line.ref.id) ?? null,
            leadMinutes: ahead.find((component) => component.id === line.ref.id)?.leadMinutes ?? 0,
          },
        ]
      : [],
  );
}
