import { describe, expect, it } from 'vitest';
import type { DraftIngredient } from '@mangia/contracts/dishes';
import {
  canBeStaple,
  choiceChange,
  choiceOptions,
  choiceValue,
  countNew,
  needsDecision,
  toIngredientRows,
  toNewDishLines,
  undecidedCount,
} from './draft-ingredients';

const ingredient = (overrides: Partial<DraftIngredient> = {}): DraftIngredient => ({
  name: 'garlic',
  sourceName: null,
  quantity: 2,
  unit: 'clove',
  note: 'minced',
  match: null,
  candidates: [],
  newType: 'ingredient',
  isEitherWay: false,
  isStaple: false,
  recipe: null,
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

describe('buy or make', () => {
  const BREAD = ingredient({ name: 'bread', quantity: 4, unit: 'slice', note: null, isEitherWay: true });
  const SALT = ingredient({ name: 'salt', quantity: null, unit: null, note: null, isStaple: true });

  it('leaves what can be bought or made undecided until the cook picks, unless they already have it', () => {
    const rows = toIngredientRows([BREAD, { ...BREAD, match: { type: 'component', id: 4, name: 'Bread' } }]);
    expect(rows.map((row) => row.choice)).toEqual([null, 'match']);
    expect(undecidedCount(rows)).toBe(1);
    expect(toNewDishLines(rows)).toHaveLength(1);
  });

  it('makes a buy-or-make component that can be bought too', () => {
    const [bread] = toIngredientRows([BREAD]);
    expect(toNewDishLines([{ ...bread!, choice: 'eitherWay' }])).toEqual([
      {
        target: { kind: 'new', type: 'component', name: 'bread', isStaple: false, canBuyToo: true },
        quantity: 4,
        unit: 'slice',
        note: null,
      },
    ]);
    expect(countNew([{ ...bread!, choice: 'eitherWay' }])).toEqual({ ingredients: 1, components: 1 });
  });

  it('preselects staples, which only a new ingredient can be', () => {
    const [salt] = toIngredientRows([SALT]);
    expect(salt).toMatchObject({ choice: 'newIngredient', isStaple: true });
    expect(canBeStaple(salt!)).toBe(true);
    expect(canBeStaple({ choice: 'newComponent' })).toBe(false);
    expect(toNewDishLines([salt!])[0]?.target).toMatchObject({ isStaple: true });
  });
});

describe('what it may already be', () => {
  const CREAM = ingredient({
    name: 'Vrhnje',
    sourceName: 'cream',
    candidates: [
      { type: 'ingredient', id: 4, name: 'Vrhnje za kuhanje' },
      { type: 'ingredient', id: 5, name: 'Slatko vrhnje' },
    ],
  });

  it('offers the match and what it may be first, then another of theirs, then new', () => {
    expect(choiceOptions(toIngredientRows([GARLIC])[0]!).map((option) => option.value)).toEqual([
      'use:ingredient:3',
      'other',
      'newIngredient',
      'newComponent',
      'eitherWay',
      'skip',
    ]);
    expect(
      choiceOptions(toIngredientRows([CREAM])[0]!)
        .slice(0, 2)
        .map((option) => option.value),
    ).toEqual(['use:ingredient:4', 'use:ingredient:5']);
  });

  it('asks the cook to confirm what it may be', () => {
    const [cream] = toIngredientRows([CREAM]);
    expect(cream?.choice).toBeNull();
    expect(needsDecision(cream!)).toBe(true);

    const [use] = choiceOptions(cream!);
    const confirmed = { ...cream!, ...choiceChange(use!) };
    expect(choiceValue(confirmed)).toBe('use:ingredient:4');
    expect(toNewDishLines([confirmed])[0]?.target).toEqual({ kind: 'existing', ref: { type: 'ingredient', id: 4 } });
  });

  it('waits while the cook picks another of theirs, and lists the one they pick', () => {
    const [cream] = toIngredientRows([CREAM]);
    const picking = { ...cream!, ...choiceChange({ value: 'other', kind: 'other' }) };
    expect(choiceValue(picking)).toBe('other');
    expect(needsDecision(picking)).toBe(true);
    expect(toNewDishLines([picking])).toEqual([]);

    const picked = { ...picking, match: { type: 'ingredient' as const, id: 9, name: 'Mlijeko' } };
    expect(needsDecision(picked)).toBe(false);
    expect(choiceOptions(picked).map((option) => option.value)).toContain('use:ingredient:9');
  });
});

describe('toNewDishLines', () => {
  it('points at what the cook has and names what to create, leaving out skipped rows', () => {
    const [garlic, miso, stock] = toIngredientRows([GARLIC, MISO, STOCK]);

    expect(toNewDishLines([garlic!, miso!, { ...stock!, choice: 'skip' }])).toEqual([
      { target: { kind: 'existing', ref: { type: 'ingredient', id: 3 } }, quantity: 2, unit: 'clove', note: 'minced' },
      {
        target: { kind: 'new', type: 'ingredient', name: 'miso', isStaple: false, canBuyToo: false },
        quantity: 1,
        unit: 'tbsp',
        note: null,
      },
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

    expect(toNewDishLines([{ ...garlic!, choice: 'newComponent' }])[0]?.target).toEqual({
      kind: 'new',
      type: 'component',
      name: 'garlic',
      isStaple: false,
      canBuyToo: false,
    });
  });
});

describe('countNew', () => {
  it('counts each new name once', () => {
    const rows = toIngredientRows([GARLIC, MISO, ingredient({ name: 'Miso' }), STOCK]);

    expect(countNew(rows)).toEqual({ ingredients: 1, components: 1 });
  });
});
