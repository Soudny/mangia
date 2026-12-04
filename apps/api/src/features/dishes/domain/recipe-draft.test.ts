import { describe, expect, it } from 'vitest';
import { catalogueLines, type CookbookCatalogue } from './catalogue.js';
import { formatSteps, hasRecipe, toRecipeDraft, type ExtractedIngredient, type RecipeExtraction } from './recipe-draft.js';

const CATALOGUE: CookbookCatalogue = {
  ingredients: [
    { id: 3, name: 'Češnjak' },
    { id: 7, name: 'Spaghetti' },
  ],
  components: [{ id: 12, name: 'Pesto' }],
};

const ingredient = (overrides: Partial<ExtractedIngredient> = {}): ExtractedIngredient => ({
  name: 'garlic',
  quantity: 2,
  unit: 'clove',
  note: 'minced',
  isEstimate: false,
  isComponent: false,
  isEitherWay: false,
  isStaple: false,
  ...overrides,
});

const extraction = (overrides: Partial<RecipeExtraction> = {}): RecipeExtraction => ({
  isRecipe: true,
  problem: null,
  name: ' Spaghetti al pesto ',
  description: ' Quick weeknight pasta. ',
  servings: 2,
  course: 'firstCourse',
  ingredients: [ingredient()],
  imageUrl: null,
  steps: [
    { text: '1. Boil the pasta.', imageUrl: null },
    { text: 'Step 2) Toss with pesto.', imageUrl: null },
  ],
  ...overrides,
});

const firstIngredient = (overrides: Partial<ExtractedIngredient>) =>
  toRecipeDraft(extraction({ ingredients: [ingredient(overrides)] }), CATALOGUE).ingredients[0];

describe('catalogueLines', () => {
  it('lists ingredients and components with their keys', () => {
    expect(catalogueLines(CATALOGUE)).toEqual(['i3: Češnjak', 'i7: Spaghetti', 'c12: Pesto (component)']);
  });
});

const step = (text: string, imageUrl: string | null = null) => ({ text, imageUrl });

describe('formatSteps', () => {
  it('numbers the steps afresh and drops empty ones', () => {
    expect(formatSteps([step('3. Boil.'), step('  '), step('Step 4) Toss.')])).toBe('1. Boil.\n2. Toss.');
  });

  it("puts a step's photo at the end of its line, and only a web address", () => {
    expect(formatSteps([step('Boil.', 'https://cdn.example.com/boil.jpg'), step('Toss. ![](image:nope)', 'javascript:alert(1)')])).toBe(
      '1. Boil. ![](https://cdn.example.com/boil.jpg)\n2. Toss. ![](image:nope)',
    );
  });
});

describe('toRecipeDraft', () => {
  it('trims the fields and keeps only the method in the instructions', () => {
    const draft = toRecipeDraft(extraction(), CATALOGUE);

    expect(draft).toMatchObject({
      name: 'Spaghetti al pesto',
      description: 'Quick weeknight pasta.',
      servings: 2,
      course: 'firstCourse',
      imageUrl: null,
      instructions: '1. Boil the pasta.\n2. Toss with pesto.',
    });
  });

  it('reads an ingredient as the source names it, matched by name alone', () => {
    expect(firstIngredient({})).toEqual({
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
    });
  });

  it('matches the same name, ignoring case and accents', () => {
    expect(firstIngredient({ name: 'SPAGHETTI' })?.match).toEqual({ type: 'ingredient', id: 7, name: 'Spaghetti' });
    expect(firstIngredient({ name: 'cesnjak' })?.match).toEqual({ type: 'ingredient', id: 3, name: 'Češnjak' });
    expect(firstIngredient({ name: 'pesto', isComponent: true })?.match).toEqual({ type: 'component', id: 12, name: 'Pesto' });
  });

  it('marks what is new as an ingredient or a component', () => {
    expect(firstIngredient({ name: 'miso gravy', isComponent: true })).toMatchObject({ match: null, newType: 'component' });
  });

  it("takes the reader's dish photo, else the page's", () => {
    expect(toRecipeDraft(extraction({ imageUrl: 'https://a.example/x.jpg' }), CATALOGUE, 'https://b.example/y.jpg').imageUrl).toBe(
      'https://a.example/x.jpg',
    );
    expect(toRecipeDraft(extraction({ imageUrl: 'not a url' }), CATALOGUE, 'https://b.example/y.jpg').imageUrl).toBe(
      'https://b.example/y.jpg',
    );
  });

  it('keeps only courses from the list', () => {
    expect(toRecipeDraft(extraction({ course: 'main' }), CATALOGUE).course).toBe('main');
    expect(toRecipeDraft(extraction({ course: 'brunch' }), CATALOGUE).course).toBeNull();
  });

  it('passes on what can be bought or made, and staples, but a component is never a staple', () => {
    expect(firstIngredient({ name: 'bread', isEitherWay: true })).toMatchObject({ isEitherWay: true, isStaple: false });
    expect(firstIngredient({ name: 'salt', isStaple: true })).toMatchObject({ isStaple: true });
    expect(firstIngredient({ name: 'stock', isStaple: true, isComponent: true })).toMatchObject({ isStaple: false });
  });

  it('marks an estimated amount in the note and drops amounts out of range', () => {
    expect(firstIngredient({ isEstimate: true, note: null })?.note).toBe('~');
    expect(firstIngredient({ isEstimate: true, note: 'softened' })?.note).toBe('~ softened');
    expect(firstIngredient({ quantity: 0 })).toMatchObject({ quantity: null });
  });

  it('keeps only units from the list', () => {
    expect(firstIngredient({ unit: 'tbsp' })?.unit).toBe('tbsp');
    expect(firstIngredient({ unit: 'sprigs' })?.unit).toBeNull();
    expect(firstIngredient({ unit: null })?.unit).toBeNull();
  });

  it('drops ingredients without a name and keeps the name within limits', () => {
    const draft = toRecipeDraft(extraction({ ingredients: [ingredient({ name: ' ' }), ingredient({ name: 'x'.repeat(300) })] }), CATALOGUE);

    expect(draft.ingredients).toHaveLength(1);
    expect(draft.ingredients[0]?.name).toHaveLength(100);
  });

  it('drops an empty description and servings out of range', () => {
    const draft = toRecipeDraft(extraction({ description: '  ', servings: 0 }), CATALOGUE);

    expect(draft.description).toBeNull();
    expect(draft.servings).toBeNull();
  });
});

describe('hasRecipe', () => {
  it('needs the reader to call it a recipe', () => {
    expect(hasRecipe(extraction({ isRecipe: false }))).toBe(false);
  });

  it('needs at least one ingredient or step', () => {
    expect(hasRecipe(extraction({ ingredients: [ingredient({ name: ' ' })], steps: [] }))).toBe(false);
    expect(hasRecipe(extraction({ ingredients: [], steps: [{ text: 'Boil.', imageUrl: null }] }))).toBe(true);
  });
});
