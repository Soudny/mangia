import { describe, expect, it, vi } from 'vitest';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import type { RecipeExtraction } from '../../domain/recipe-draft.js';
import type { RecipeReader } from '../../recipe-source/recipe-reader.js';
import { ReadRecipeSource, ReadRecipeSourceHandler } from './read-recipe-source.handler.js';

const extraction: RecipeExtraction = {
  isRecipe: true,
  problem: null,
  name: 'Pancakes',
  description: null,
  servings: 4,
  ingredients: ['2 eggs', '250 ml milk'],
  steps: ['Whisk.', 'Fry.'],
};

const handlerReading = (result: RecipeExtraction) => {
  const reader: RecipeReader = { read: vi.fn().mockResolvedValue(result) };
  return { reader, handler: new ReadRecipeSourceHandler(reader) };
};

describe('ReadRecipeSourceHandler', () => {
  it('turns what the reader found into a draft', async () => {
    const { reader, handler } = handlerReading(extraction);
    const source = { kind: 'url', url: 'https://example.com/pancakes' } as const;

    const draft = await handler.execute(new ReadRecipeSource(source));

    expect(reader.read).toHaveBeenCalledWith(source);
    expect(draft).toEqual({
      name: 'Pancakes',
      description: null,
      servings: 4,
      instructions: '- 2 eggs\n- 250 ml milk\n\n1. Whisk.\n2. Fry.',
    });
  });

  it('says why when the source holds no recipe', async () => {
    const { handler } = handlerReading({ ...extraction, isRecipe: false, problem: 'The video description has no recipe.' });

    const result = handler.execute(new ReadRecipeSource({ kind: 'text', text: 'Subscribe for more videos every week!' }));

    await expect(result).rejects.toBeInstanceOf(RecipeNotFoundError);
    await expect(result).rejects.toMatchObject({ params: { reason: 'The video description has no recipe.' } });
  });
});
