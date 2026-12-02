import { describe, expect, it } from 'vitest';
import { formatInstructions, hasRecipe, toRecipeDraft, type RecipeExtraction } from './recipe-draft.js';

const extraction = (overrides: Partial<RecipeExtraction> = {}): RecipeExtraction => ({
  isRecipe: true,
  problem: null,
  name: ' Cacio e pepe ',
  description: ' Roman pasta with cheese and pepper. ',
  servings: 2,
  ingredients: ['200 g spaghetti', ' 100 g pecorino ', ''],
  steps: ['1. Boil the pasta.', 'Step 2) Toss with cheese and pasta water.'],
  ...overrides,
});

describe('formatInstructions', () => {
  it('lists ingredients, then numbered steps', () => {
    expect(formatInstructions(['200 g spaghetti', 'pepper'], ['Boil.', 'Toss.'])).toBe('- 200 g spaghetti\n- pepper\n\n1. Boil.\n2. Toss.');
  });

  it('renumbers steps that came numbered and drops empty ones', () => {
    expect(formatInstructions([], ['3. Boil.', '  ', 'Step 4) Toss.'])).toBe('1. Boil.\n2. Toss.');
  });

  it('is empty when there is nothing', () => {
    expect(formatInstructions([], [])).toBe('');
  });
});

describe('toRecipeDraft', () => {
  it('trims the fields and formats the instructions', () => {
    expect(toRecipeDraft(extraction())).toEqual({
      name: 'Cacio e pepe',
      description: 'Roman pasta with cheese and pepper.',
      servings: 2,
      instructions: '- 200 g spaghetti\n- 100 g pecorino\n\n1. Boil the pasta.\n2. Toss with cheese and pasta water.',
    });
  });

  it('drops an empty description and servings out of range', () => {
    const draft = toRecipeDraft(extraction({ description: '  ', servings: 0 }));

    expect(draft.description).toBeNull();
    expect(draft.servings).toBeNull();
  });

  it('keeps the name within the dish title limit', () => {
    expect(toRecipeDraft(extraction({ name: 'x'.repeat(300) })).name).toHaveLength(120);
  });
});

describe('hasRecipe', () => {
  it('needs the reader to call it a recipe', () => {
    expect(hasRecipe(extraction({ isRecipe: false }))).toBe(false);
  });

  it('needs at least one ingredient or step', () => {
    expect(hasRecipe(extraction({ ingredients: [' '], steps: [] }))).toBe(false);
    expect(hasRecipe(extraction({ ingredients: [], steps: ['Boil.'] }))).toBe(true);
  });
});
