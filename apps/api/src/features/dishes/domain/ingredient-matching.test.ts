import { describe, expect, it } from 'vitest';
import type { DraftIngredient } from '@mangia/contracts/dishes';
import { catalogueLines, type CookbookCatalogue } from './catalogue.js';
import { applyMatches, byName, ingredientsToMatch, normalizeName } from './ingredient-matching.js';

const CATALOGUE: CookbookCatalogue = {
  ingredients: [
    { id: 3, name: 'Češnjak' },
    { id: 4, name: 'Vrhnje za kuhanje' },
    { id: 5, name: 'Slatko vrhnje' },
    { id: 6, name: 'Đumbir' },
  ],
  components: [{ id: 12, name: 'Pesto' }],
};

const draft = (name: string, overrides: Partial<DraftIngredient> = {}): DraftIngredient => ({
  name,
  sourceName: null,
  quantity: null,
  unit: null,
  note: null,
  match: null,
  candidates: [],
  newType: 'ingredient',
  isEitherWay: false,
  isStaple: false,
  recipe: null,
  ...overrides,
});

describe('normalizeName', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(normalizeName('  Češnjak   mladi ')).toBe('cesnjak mladi');
    expect(normalizeName('Đumbir')).toBe('dumbir');
  });
});

describe('byName', () => {
  it('finds the same name written without accents', () => {
    expect(byName('dumbir', CATALOGUE)).toEqual({ type: 'ingredient', id: 6, name: 'Đumbir' });
    expect(byName('ginger', CATALOGUE)).toBeNull();
  });
});

describe('ingredientsToMatch', () => {
  const ingredients = [
    draft('Češnjak', { match: { type: 'ingredient', id: 3, name: 'Češnjak' } }),
    draft('stock', { newType: 'component', note: 'hot' }),
  ];

  it('leaves out what the names already matched', () => {
    expect(ingredientsToMatch(ingredients, { catalogue: CATALOGUE, language: null })).toEqual([
      { index: 1, name: 'stock', note: 'hot', isComponent: true },
    ]);
  });

  it('has nothing to do without a catalogue or a language', () => {
    const empty = { ingredients: [], components: [] };
    expect(ingredientsToMatch(ingredients, { catalogue: empty, language: null })).toEqual([]);
    expect(ingredientsToMatch(ingredients, { catalogue: empty, language: 'hr' })).toHaveLength(1);
  });
});

describe('applyMatches', () => {
  it('takes the match, keeping the name the recipe used', () => {
    const [garlic] = applyMatches([draft('garlic')], [{ index: 0, existing: 'i3', possible: [], name: 'Češnjak' }], CATALOGUE);

    expect(garlic).toMatchObject({ name: 'Češnjak', sourceName: 'garlic', match: { type: 'ingredient', id: 3 } });
  });

  it('offers what it may be, without unknown keys, repeats or the match itself', () => {
    const [cream] = applyMatches(
      [draft('cream')],
      [{ index: 0, existing: null, possible: ['i4', 'i99', 'i4', 'i5', 'c12', 'i6'], name: 'Vrhnje' }],
      CATALOGUE,
    );

    expect(cream?.match).toBeNull();
    expect(cream?.candidates.map((ref) => ref.id)).toEqual([4, 5, 12]);
  });

  it('matches a new name that turns out to be one the cook has', () => {
    const [pesto] = applyMatches([draft('basil pesto')], [{ index: 0, existing: null, possible: [], name: 'pesto' }], CATALOGUE);

    expect(pesto?.match).toEqual({ type: 'component', id: 12, name: 'Pesto' });
  });

  it('keeps an empty name and leaves the rest as they were', () => {
    const ingredients = [draft('salt'), draft('Češnjak', { match: { type: 'ingredient', id: 3, name: 'Češnjak' } })];
    const result = applyMatches(
      ingredients,
      [
        { index: 0, existing: null, possible: [], name: ' ' },
        { index: 1, existing: 'i4', possible: [], name: 'x' },
      ],
      CATALOGUE,
    );

    expect(result[0]).toMatchObject({ name: 'salt', sourceName: null, match: null });
    expect(result[1]).toBe(ingredients[1]);
  });
});

describe('matching by translated names', () => {
  const catalogue = {
    ingredients: [{ id: 7, name: 'Kikiriki maslac', nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' }],
    components: [],
  };

  it('finds an ingredient by its English or Croatian name, answering with its own', () => {
    expect(byName('peanut butter', catalogue)).toEqual({ type: 'ingredient', id: 7, name: 'Kikiriki maslac' });
    expect(byName('Kikiriki  Maslac', catalogue)).toEqual({ type: 'ingredient', id: 7, name: 'Kikiriki maslac' });
  });

  it('shows the matcher the other names', () => {
    expect(catalogueLines(catalogue)).toEqual(['i7: Kikiriki maslac (also: Peanut butter)']);
  });
});
