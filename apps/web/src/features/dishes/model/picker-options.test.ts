import { describe, expect, it } from 'vitest';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { canCreateIngredient, firstComponentIndex, pickerOptions } from './picker-options';

const ingredients = [
  { id: 1, name: 'Basil' },
  { id: 2, name: 'Garlic' },
];
const components = [
  { id: 20, name: 'Pesto' },
  { id: 21, name: 'Garlic oil' },
];

describe('pickerOptions', () => {
  it('finds an ingredient by its name in the other language', () => {
    const translated = [{ id: 3, name: 'Kikiriki maslac', nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' }];
    expect(pickerOptions({ ingredients: translated, components: [], text: 'peanut', value: null })).toEqual([
      { type: 'ingredient', id: 3, name: 'Kikiriki maslac' },
    ]);
    expect(canCreateIngredient(translated, 'Peanut butter', null)).toBe(false);
  });

  it('lists ingredients then components matching the text', () => {
    expect(pickerOptions({ ingredients, components, text: 'gar', value: null })).toEqual([
      { type: 'ingredient', id: 2, name: 'Garlic' },
      { type: 'component', id: 21, name: 'Garlic oil' },
    ]);
  });

  it('shows everything while the text is the chosen name', () => {
    const value: NamedRef = { type: 'ingredient', id: 1, name: 'Basil' };

    expect(pickerOptions({ ingredients, components, text: 'Basil', value })).toHaveLength(4);
  });

  it('leaves out the component being edited', () => {
    const options = pickerOptions({ ingredients, components, text: '', value: null, excludeComponentId: 20 });

    expect(options.map((option) => option.id)).toEqual([1, 2, 21]);
    expect(firstComponentIndex(options)).toBe(2);
  });
});

describe('canCreateIngredient', () => {
  it('offers a new ingredient only for an unknown name', () => {
    expect(canCreateIngredient(ingredients, 'Thyme', null)).toBe(true);
    expect(canCreateIngredient(ingredients, ' basil ', null)).toBe(false);
    expect(canCreateIngredient(ingredients, '  ', null)).toBe(false);
    expect(canCreateIngredient(ingredients, 'Pesto', { type: 'component', id: 20, name: 'Pesto' })).toBe(false);
  });
});
