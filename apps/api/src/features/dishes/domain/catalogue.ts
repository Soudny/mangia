import type { NamedRef, Ref } from '@mangia/contracts/cookbook';

type Named = { id: number; name: string };

/** The cook's ingredients and components, which read ingredients are matched against. */
export type CookbookCatalogue = { ingredients: Named[]; components: Named[] };

export const catalogueKey = (ref: Ref): string => `${ref.type === 'ingredient' ? 'i' : 'c'}${String(ref.id)}`;

export function catalogueLines(catalogue: CookbookCatalogue): string[] {
  return [
    ...catalogue.ingredients.map((item) => `${catalogueKey({ type: 'ingredient', id: item.id })}: ${item.name}`),
    ...catalogue.components.map((item) => `${catalogueKey({ type: 'component', id: item.id })}: ${item.name} (component)`),
  ];
}

/** What a catalogue key such as "i12" stands for, or null when it is not in the catalogue. */
export function byKey(key: string | null, catalogue: CookbookCatalogue): NamedRef | null {
  const found = key?.trim().match(/^([ic])(\d+)$/);
  if (!found) return null;
  const type = found[1] === 'i' ? 'ingredient' : 'component';
  const id = Number(found[2]);
  const item = (type === 'ingredient' ? catalogue.ingredients : catalogue.components).find((entry) => entry.id === id);
  return item ? { type, id, name: item.name } : null;
}
