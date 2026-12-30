import { describe, expect, it } from 'vitest';
import type { DishListItem, LineView } from '@mangia/contracts/dishes';
import { freeMethod, instructionSteps } from './instruction-steps';
import { keyed } from './keyed';
import { prerequisitesOf } from './prerequisites';
import { counterpartOf, storeBoughtChoices, toStoreBoughtPairs } from './store-bought-pairs';

const component = (id: number, name: string, storeBought: { id: number; name: string } | null): DishListItem => ({
  id,
  name,
  description: null,
  kind: 'component',
  course: null,
  mainVersionId: null,
  mainVersionName: null,
  versionCount: 1,
  storeBought,
  canFreeze: false,
  imageId: null,
  leadMinutes: 0,
  sourceUrl: null,
});

const pairs = toStoreBoughtPairs([component(7, 'Bread', { id: 40, name: 'Bread' }), component(8, 'Smoked brisket', null)]);

const extras = { quantity: null, unit: null, note: null };

describe('toStoreBoughtPairs', () => {
  it('maps paired components to ingredients and back', () => {
    expect(pairs.storeBoughtOf.get(7)).toEqual({ id: 40, name: 'Bread' });
    expect(pairs.storeBoughtOf.has(8)).toBe(false);
    expect(pairs.madeAs.get(40)).toEqual({ id: 7, name: 'Bread' });
  });
});

describe('counterpartOf', () => {
  it('finds the other way to have it', () => {
    expect(counterpartOf({ type: 'component', id: 7, name: 'Bread' }, pairs)).toEqual({ type: 'ingredient', id: 40, name: 'Bread' });
    expect(counterpartOf({ type: 'ingredient', id: 40, name: 'Bread' }, pairs)).toEqual({ type: 'component', id: 7, name: 'Bread' });
    expect(counterpartOf({ type: 'component', id: 8, name: 'Smoked brisket' }, pairs)).toBeNull();
  });
});

describe('storeBoughtChoices', () => {
  it('offers ingredients that stand in for no other component', () => {
    const ingredients = [
      { id: 40, name: 'Bread' },
      { id: 41, name: 'Butter' },
    ];

    expect(storeBoughtChoices(ingredients, pairs, 8)).toEqual([{ id: 41, name: 'Butter' }]);
    expect(storeBoughtChoices(ingredients, pairs, 7)).toEqual(ingredients);
  });
});

describe('prerequisitesOf', () => {
  it('lists the components items need made, with their store-bought alternative', () => {
    const lines: LineView[] = [
      { kind: 'item', ref: { type: 'ingredient', id: 1, name: 'Salt' }, ...extras },
      { kind: 'item', ref: { type: 'component', id: 8, name: 'Smoked brisket' }, quantity: 500, unit: 'g', note: 'sliced' },
      { kind: 'item', ref: { type: 'component', id: 7, name: 'Bread' }, ...extras },
      {
        kind: 'slot',
        slotName: 'Sauce',
        ...extras,
        options: [{ ref: { type: 'component', id: 9, name: 'BBQ sauce' }, tier: 'best', note: null }],
      },
    ];

    expect(prerequisitesOf(lines, pairs, [{ id: 8, name: 'Smoked brisket', leadMinutes: 720 }])).toEqual([
      { component: { id: 8, name: 'Smoked brisket' }, quantity: 500, unit: 'g', note: 'sliced', storeBought: null, leadMinutes: 720 },
      { component: { id: 7, name: 'Bread' }, ...extras, storeBought: { id: 40, name: 'Bread' }, leadMinutes: 0 },
    ]);
  });
});

describe('instructionSteps', () => {
  it('reads numbered lines as steps', () => {
    expect(instructionSteps('1. Fry the onion.\n\n2) Add the rice.')).toEqual([
      { text: 'Fry the onion.', images: [], waitMinutes: 0 },
      { text: 'Add the rice.', images: [], waitMinutes: 0 },
    ]);
  });

  it("takes a step's wait off its line", () => {
    expect(instructionSteps('1. Knead. [wait 1h 30m]\n2. Bake.')).toEqual([
      { text: 'Knead.', images: [], waitMinutes: 90 },
      { text: 'Bake.', images: [], waitMinutes: 0 },
    ]);
    expect(freeMethod('Mix and leave overnight [čekaj 12h].')).toEqual({ text: 'Mix and leave overnight.', images: [], waitMinutes: 720 });
  });

  it("takes a step's photos off its line", () => {
    const id = '0f8fad5b-d9cb-469f-a165-70867728950e';
    expect(instructionSteps(`1. Fry. ![](image:${id})`)).toEqual([{ text: 'Fry.', images: [{ kind: 'stored', id }], waitMinutes: 0 }]);
    expect(freeMethod(`Fry the onion. ![](image:${id})\nThen the rice.`)).toEqual({
      text: 'Fry the onion.\nThen the rice.',
      images: [{ kind: 'stored', id }],
      waitMinutes: 0,
    });
  });

  it('leaves free text as written', () => {
    expect(instructionSteps('Fry the onion.\n2. Add the rice.')).toBeNull();
    expect(instructionSteps('  ')).toBeNull();
  });
});

describe('keyed', () => {
  it('numbers repeated content', () => {
    expect(keyed(['salt', 'oil', 'salt'], (item) => item).map(({ key }) => key)).toEqual(['salt', 'oil', 'salt#2']);
  });
});
