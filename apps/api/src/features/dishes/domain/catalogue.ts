import type { NamedRef, Ref } from '@mangia/contracts/cookbook';
import { ingredientNames } from '@mangia/contracts/ingredients';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';

/** Something the cook has: its name, and for an ingredient its Croatian and English names. */
type Named = { id: number; name: string; nameHr?: string | null; nameEn?: string | null };

/** Every different name an ingredient goes by: the one it is shown by first, then its Croatian and English ones. */
export const namesOf = (item: Named): string[] => {
  const seen = new Set<string>();
  return [item.name, ...ingredientNames(item)].filter((name) => {
    const key = name.toLocaleLowerCase('hr');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** The cook's ingredients and components, which read ingredients are matched against. */
export type CookbookCatalogue = { ingredients: Named[]; components: Named[] };

export const toCatalogue = (graph: CookbookGraph): CookbookCatalogue => ({
  ingredients: [...graph.ingredients.values()].map(({ id, name, nameHr, nameEn }) => ({ id, name, nameHr, nameEn })),
  components: [...graph.dishes.values()].filter((dish) => dish.kind === 'component').map(({ id, name }) => ({ id, name })),
});

export const catalogueKey = (ref: Ref): string => `${ref.type === 'ingredient' ? 'i' : 'c'}${String(ref.id)}`;

export function catalogueLines(catalogue: CookbookCatalogue): string[] {
  return [
    ...catalogue.ingredients.map((item) => {
      const [name, ...also] = namesOf(item);
      return `${catalogueKey({ type: 'ingredient', id: item.id })}: ${name ?? item.name}${also.length > 0 ? ` (also: ${also.join(', ')})` : ''}`;
    }),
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
