import { describe, expect, it, vi } from 'vitest';
import type { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { GraphBuilder } from '../../../../shared/cookbook-graph/testing/test-graph.js';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import type { RecipeExtraction } from '../../domain/recipe-draft.js';
import type { RecipeReader } from '../../recipe-source/recipe-reader.js';
import type { VideoTranscripts } from '../../recipe-source/video-transcripts.js';
import { ReadRecipeSource, ReadRecipeSourceHandler } from './read-recipe-source.handler.js';

const USER = 'user-1';

const extraction: RecipeExtraction = {
  isRecipe: true,
  problem: null,
  name: 'Pancakes',
  description: null,
  servings: 4,
  course: 'breakfast',
  ingredients: [
    {
      name: 'eggs',
      quantity: 2,
      unit: null,
      note: null,
      isEstimate: false,
      isComponent: false,
      isEitherWay: false,
      isStaple: false,
      existing: 'i1',
    },
    {
      name: 'milk',
      quantity: 250,
      unit: 'ml',
      note: null,
      isEstimate: false,
      isComponent: false,
      isEitherWay: false,
      isStaple: false,
      existing: null,
    },
  ],
  steps: ['Whisk.', 'Fry.'],
};

const cookbook = new GraphBuilder().ingredient(1, 'Jaja').component(20, 'Pesto', []).dish(30, 'Lasagne', []).graph;

const handlerReading = (result: RecipeExtraction, transcript: string | null = null) => {
  const reader: RecipeReader = { read: vi.fn().mockResolvedValue(result) };
  const transcripts: VideoTranscripts = { get: vi.fn().mockResolvedValue(transcript) };
  const graphs = { load: vi.fn().mockResolvedValue(cookbook) } as unknown as CookbookGraphRepository;
  return { reader, transcripts, graphs, handler: new ReadRecipeSourceHandler(reader, transcripts, graphs) };
};

describe('ReadRecipeSourceHandler', () => {
  it("reads a page against the cook's ingredients and components", async () => {
    const { reader, transcripts, graphs, handler } = handlerReading(extraction);
    const source = { kind: 'url', url: 'https://example.com/pancakes' } as const;

    const draft = await handler.execute(new ReadRecipeSource(USER, source));

    expect(transcripts.get).not.toHaveBeenCalled();
    expect(graphs.load).toHaveBeenCalledWith(USER);
    expect(reader.read).toHaveBeenCalledWith(source, null, {
      ingredients: [{ id: 1, name: 'Jaja' }],
      components: [{ id: 20, name: 'Pesto' }],
    });
    expect(draft).toEqual({
      name: 'Pancakes',
      description: null,
      servings: 4,
      course: 'breakfast',
      instructions: '1. Whisk.\n2. Fry.',
      ingredients: [
        {
          name: 'eggs',
          quantity: 2,
          unit: null,
          note: null,
          match: { type: 'ingredient', id: 1, name: 'Jaja' },
          newType: 'ingredient',
          isEitherWay: false,
          isStaple: false,
        },
        { name: 'milk', quantity: 250, unit: 'ml', note: null, match: null, newType: 'ingredient', isEitherWay: false, isStaple: false },
      ],
    });
  });

  it('gives the reader the transcript of a video', async () => {
    const { reader, transcripts, handler } = handlerReading(extraction, 'Crack two eggs into the bowl.');
    const source = { kind: 'url', url: 'https://youtu.be/abc123' } as const;

    await handler.execute(new ReadRecipeSource(USER, source));

    expect(transcripts.get).toHaveBeenCalledWith('https://youtu.be/abc123');
    expect(reader.read).toHaveBeenCalledWith(source, 'Crack two eggs into the bowl.', expect.anything());
  });

  it('says why when the source holds no recipe', async () => {
    const { handler } = handlerReading({ ...extraction, isRecipe: false, problem: 'The video description has no recipe.' });

    const result = handler.execute(new ReadRecipeSource(USER, { kind: 'text', text: 'Subscribe for more videos every week!' }));

    await expect(result).rejects.toBeInstanceOf(RecipeNotFoundError);
    await expect(result).rejects.toMatchObject({ params: { reason: 'The video description has no recipe.' } });
  });
});
