import { describe, expect, it, vi } from 'vitest';
import type { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { GraphBuilder } from '../../../../shared/cookbook-graph/testing/test-graph.js';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import type { RecipeExtraction } from '../../domain/recipe-draft.js';
import type { IngredientMatcher } from '../../recipe-source/ingredient-matcher.js';
import type { RecipePages } from '../../recipe-source/recipe-pages.js';
import type { RecipeReader } from '../../recipe-source/recipe-reader.js';
import { SourceMaterials } from '../../recipe-source/source-material.js';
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
      name: 'jaja',
      quantity: 2,
      unit: null,
      note: null,
      isEstimate: false,
      isComponent: false,
      isEitherWay: false,
      isStaple: false,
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
    },
  ],
  imageUrl: null,
  steps: [
    { text: 'Whisk.', imageUrl: 'https://example.com/whisk.jpg', waitMinutes: null },
    { text: 'Fry.', imageUrl: null, waitMinutes: null },
  ],
  makeAheadMinutes: null,
  components: [],
};

const cookbook = new GraphBuilder().ingredient(1, 'Jaja').component(20, 'Pesto', []).dish(30, 'Lasagne', []).graph;

const PAGE_PHOTOS = { dish: 'https://example.com/pancakes.jpg', steps: [{ text: 'Whisk', imageUrl: 'https://example.com/whisk.jpg' }] };

const milkVerdict = { index: 1, existing: null, possible: ['i1'], name: 'Mlijeko' };

const handlerReading = (
  result: RecipeExtraction,
  transcript: string | null = null,
  matching: Promise<unknown> = Promise.resolve([milkVerdict]),
) => {
  const reader: RecipeReader = { read: vi.fn().mockResolvedValue(result) };
  const matcher: IngredientMatcher = { match: vi.fn().mockReturnValue(matching) };
  const transcripts: VideoTranscripts = { get: vi.fn().mockResolvedValue(transcript) };
  const graphs = { load: vi.fn().mockResolvedValue(cookbook) } as unknown as CookbookGraphRepository;
  const pages: RecipePages = { photos: vi.fn().mockResolvedValue(PAGE_PHOTOS) };
  return {
    reader,
    matcher,
    transcripts,
    graphs,
    pages,
    handler: new ReadRecipeSourceHandler(reader, matcher, new SourceMaterials(transcripts, pages), graphs),
  };
};

describe('ReadRecipeSourceHandler', () => {
  it("reads a page, then matches what its names did not to the cook's ingredients and components", async () => {
    const { reader, matcher, transcripts, graphs, handler } = handlerReading(extraction);
    const source = { kind: 'url', url: 'https://example.com/pancakes', language: 'hr' } as const;

    const draft = await handler.execute(new ReadRecipeSource(USER, source));

    expect(transcripts.get).not.toHaveBeenCalled();
    expect(graphs.load).toHaveBeenCalledWith(USER);
    expect(reader.read).toHaveBeenCalledWith(source, null, PAGE_PHOTOS);
    expect(matcher.match).toHaveBeenCalledWith([{ index: 1, name: 'milk', note: null, isComponent: false }], {
      catalogue: { ingredients: [{ id: 1, name: 'Jaja' }], components: [{ id: 20, name: 'Pesto' }] },
      language: 'hr',
    });
    expect(draft).toEqual({
      name: 'Pancakes',
      description: null,
      servings: 4,
      course: 'breakfast',
      imageUrl: 'https://example.com/pancakes.jpg',
      instructions: '1. Whisk. ![](https://example.com/whisk.jpg)\n2. Fry.',
      makeAheadMinutes: null,
      ingredients: [
        {
          name: 'jaja',
          sourceName: null,
          quantity: 2,
          unit: null,
          note: null,
          match: { type: 'ingredient', id: 1, name: 'Jaja' },
          candidates: [],
          newType: 'ingredient',
          isEitherWay: false,
          isStaple: false,
          recipe: null,
        },
        {
          name: 'Mlijeko',
          sourceName: 'milk',
          quantity: 250,
          unit: 'ml',
          note: null,
          match: null,
          candidates: [{ type: 'ingredient', id: 1, name: 'Jaja' }],
          newType: 'ingredient',
          isEitherWay: false,
          isStaple: false,
          recipe: null,
        },
      ],
    });
  });

  it("matches the ingredients of a component's recipe with the dish's", async () => {
    const [eggs, milk] = extraction.ingredients;
    const batter = {
      name: 'batter',
      servings: null,
      makeAheadMinutes: 30,
      ingredients: [milk!],
      steps: [{ text: 'Whisk.', imageUrl: null, waitMinutes: 30 }],
    };
    const { matcher, handler } = handlerReading(
      { ...extraction, ingredients: [eggs!], components: [batter] },
      null,
      Promise.resolve([{ ...milkVerdict, index: 2 }]),
    );

    const draft = await handler.execute(
      new ReadRecipeSource(USER, { kind: 'text', text: 'Batter: milk, whisk and rest. Fry with eggs.', language: 'en' }),
    );

    expect(matcher.match).toHaveBeenCalledWith(
      [
        { index: 0, name: 'batter', note: null, isComponent: true },
        { index: 2, name: 'milk', note: null, isComponent: false },
      ],
      expect.anything(),
    );
    expect(draft.ingredients.map((ingredient) => ingredient.name)).toEqual(['batter', 'jaja']);
    expect(draft.ingredients[0]?.recipe).toMatchObject({
      makeAheadMinutes: 30,
      instructions: '1. Whisk. [wait 30m]',
      ingredients: [{ name: 'Mlijeko', sourceName: 'milk' }],
    });
  });

  it('still gives the recipe, matched by name alone, when matching fails', async () => {
    const { handler } = handlerReading(extraction, null, Promise.reject(new Error('overloaded')));

    const draft = await handler.execute(new ReadRecipeSource(USER, { kind: 'text', text: 'Two eggs, milk; whisk and fry them.' }));

    expect(draft.ingredients.map((ingredient) => [ingredient.name, ingredient.match?.id ?? null])).toEqual([
      ['jaja', 1],
      ['milk', null],
    ]);
  });

  it('gives the reader the transcript of a video', async () => {
    const { reader, transcripts, handler } = handlerReading(extraction, 'Crack two eggs into the bowl.');
    const source = { kind: 'url', url: 'https://youtu.be/abc123' } as const;

    await handler.execute(new ReadRecipeSource(USER, source));

    expect(transcripts.get).toHaveBeenCalledWith('https://youtu.be/abc123');
    // Without a language picked, the recipe is written in the language the app is in (Croatian outside a request).
    expect(reader.read).toHaveBeenCalledWith({ ...source, language: 'hr' }, 'Crack two eggs into the bowl.', {
      dish: 'https://i.ytimg.com/vi/abc123/sddefault.jpg',
      steps: [],
    });
  });

  it('says why when the source holds no recipe', async () => {
    const { handler } = handlerReading({ ...extraction, isRecipe: false, problem: 'The video description has no recipe.' });

    const result = handler.execute(new ReadRecipeSource(USER, { kind: 'text', text: 'Subscribe for more videos every week!' }));

    await expect(result).rejects.toBeInstanceOf(RecipeNotFoundError);
    await expect(result).rejects.toMatchObject({ params: { reason: 'The video description has no recipe.' } });
  });
});
