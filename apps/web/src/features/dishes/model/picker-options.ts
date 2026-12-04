import type { NamedRef } from '@mangia/contracts/cookbook';
import { ingredientNames, type NamedIngredient } from '@mangia/contracts/ingredients';

type Named = NamedIngredient & { id: number; name: string };

type PickerSource = {
  ingredients: readonly Named[];
  components: readonly Named[];
  text: string;
  value: NamedRef | null;
  excludeComponentId?: number;
};

const MAX_INGREDIENTS = 40;
const MAX_COMPONENTS = 20;

export function pickerOptions({ ingredients, components, text, value, excludeComponentId }: PickerSource): NamedRef[] {
  const needle = text.trim().toLowerCase();
  const isShowingAll = !needle || value?.name === text;
  const matches = (name: string) => isShowingAll || name.toLowerCase().includes(needle);
  // An ingredient is found by its Croatian or English name too: "peanut" finds "Kikiriki maslac".
  const ingredientRefs = ingredients
    .filter((ingredient) => [ingredient.name, ...ingredientNames(ingredient)].some(matches))
    .map((ingredient): NamedRef => ({ type: 'ingredient', id: ingredient.id, name: ingredient.name }));
  const componentRefs = components
    .filter((component) => component.id !== excludeComponentId && matches(component.name))
    .map((component): NamedRef => ({ type: 'component', id: component.id, name: component.name }));
  return [...ingredientRefs.slice(0, MAX_INGREDIENTS), ...componentRefs.slice(0, MAX_COMPONENTS)];
}

export function canCreateIngredient(ingredients: readonly Named[], text: string, value: NamedRef | null): boolean {
  const name = text.trim().toLowerCase();
  const isKnown = ingredients.some((ingredient) =>
    [ingredient.name, ...ingredientNames(ingredient)].some((known) => known.toLowerCase() === name),
  );
  return name.length > 0 && !isKnown && value?.name !== text;
}

export const firstComponentIndex = (options: readonly NamedRef[]): number => options.findIndex((option) => option.type === 'component');
