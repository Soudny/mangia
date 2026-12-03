import type { NamedRef } from '@mangia/contracts/cookbook';
import type { DishListItem, StoreBoughtIngredient } from '@mangia/contracts/dishes';

type Named = { id: number; name: string };

/** Which components can be bought instead of made, and which ingredients can be made instead of bought. */
export type StoreBoughtPairs = {
  storeBoughtOf: ReadonlyMap<number, StoreBoughtIngredient>;
  madeAs: ReadonlyMap<number, Named>;
};

export function toStoreBoughtPairs(components: readonly DishListItem[]): StoreBoughtPairs {
  const paired = components.flatMap((component) => (component.storeBought ? [{ component, ingredient: component.storeBought }] : []));
  return {
    storeBoughtOf: new Map(paired.map(({ component, ingredient }) => [component.id, ingredient])),
    madeAs: new Map(paired.map(({ component, ingredient }) => [ingredient.id, { id: component.id, name: component.name }])),
  };
}

export const noPairs: StoreBoughtPairs = { storeBoughtOf: new Map(), madeAs: new Map() };

/** Ingredients a component can be bought as: any not already standing in for another component. */
export function storeBoughtChoices(ingredients: readonly Named[], pairs: StoreBoughtPairs, componentId: number): Named[] {
  return ingredients.filter((ingredient) => {
    const madeAs = pairs.madeAs.get(ingredient.id);
    return madeAs === undefined || madeAs.id === componentId;
  });
}

/** The other way to have it: a component's store-bought ingredient, or the component that makes an ingredient. */
export function counterpartOf(ref: NamedRef, pairs: StoreBoughtPairs): NamedRef | null {
  const other = ref.type === 'component' ? pairs.storeBoughtOf.get(ref.id) : pairs.madeAs.get(ref.id);
  if (!other) return null;
  return { type: ref.type === 'component' ? 'ingredient' : 'component', id: other.id, name: other.name };
}
