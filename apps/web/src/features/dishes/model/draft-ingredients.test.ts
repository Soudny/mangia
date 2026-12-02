import { describe, expect, it } from 'vitest';
import type { DraftIngredient } from '@mangia/contracts/dishes';
import { choicesFor, countNew, toIngredientRows, toNewDishLines } from './draft-ingredients';

const ingredient = (overrides: Partial<DraftIngredient> = {}): DraftIngredient => ({
  name: 'garlic',
  quantity: 2,
  unit: 'clove',
  note: 'minced',
  match: null,
  newType: 'ingredient',
  ...overrides,
});

const GARLIC = ingredient({ match: { type: 'ingredient', id: 3, name: 'Češnjak' } });
const MISO = ingredient({ name: 'miso', quantity: 1, unit: 'tbsp', note: null });
const EGGS = ingredient({ name: 'eggs', quantity: 2, unit: null, note: null });
const STOCK = ingredient({ name: 'chicken stock', quantity: 250, unit: 'ml', note: null, newType: 'component' });

describe('toIngredientRows', () => {
  it('uses what the cook has, otherwise creates the suggested kind', () => {
    expect(toIngredientRows([GARLIC, MISO, STOCK]).map((row) => row.choice)).toEqual(['match', 'newIngredient', 'newComponent']);
  });

  it('makes the amount and unit editable, a count having no unit', () => {
    expect(toIngredientRows([MISO, EGGS, ingredient({ quantity: null })]).map(({ quantity, unit }) => ({ quantity, unit }))).toEqual([
      { quantity: '1', unit: 'tbsp' },
      { quantity: '2', unit: '' },
      { quantity: '', unit: 'clove' },
    ]);
  });
});

describe('choicesFor', () => {
  it('offers the match only when there is one', () => {
    expect(choicesFor(GARLIC)).toEqual(['match', 'newIngredient', 'newComponent', 'skip']);
    expect(choicesFor(MISO)).toEqual(['newIngredient', 'newComponent', 'skip']);
  });
});

describe('toNewDishLines', () => {
  it('points at what the cook has and names what to create, leaving out skipped rows', () => {
    const [garlic, miso, stock] = toIngredientRows([GARLIC, MISO, STOCK]);

    expect(toNewDishLines([garlic!, miso!, { ...stock!, choice: 'skip' }])).toEqual([
      { target: { kind: 'existing', ref: { type: 'ingredient', id: 3 } }, quantity: 2, unit: 'clove', note: 'minced' },
      { target: { kind: 'new', type: 'ingredient', name: 'miso' }, quantity: 1, unit: 'tbsp', note: null },
    ]);
  });

  it('takes the amount and unit as the cook edited them', () => {
    const [miso, eggs] = toIngredientRows([MISO, EGGS]);

    expect(
      toNewDishLines([
        { ...miso!, quantity: '1,5', unit: 'tsp' },
        { ...eggs!, quantity: 'some' },
      ]),
    ).toMatchObject([
      { quantity: 1.5, unit: 'tsp' },
      { quantity: null, unit: null },
    ]);
  });

  it('creates a matched ingredient anew when the cook says so', () => {
    const [garlic] = toIngredientRows([GARLIC]);

    expect(toNewDishLines([{ ...garlic!, choice: 'newComponent' }])[0]?.target).toEqual({ kind: 'new', type: 'component', name: 'garlic' });
  });
});

describe('countNew', () => {
  it('counts each new name once', () => {
    const rows = toIngredientRows([GARLIC, MISO, ingredient({ name: 'Miso' }), STOCK]);

    expect(countNew(rows)).toEqual({ ingredients: 1, components: 1 });
  });
});
