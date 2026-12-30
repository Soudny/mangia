import { describe, expect, it, vi } from 'vitest';
import type { RevisionRecipe } from '@mangia/contracts/dishes';
import type { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { GraphBuilder } from '../../../../shared/cookbook-graph/testing/test-graph.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { RevisedRecipe } from '../../domain/recipe-revision.js';
import type { RecipeReviser } from '../../recipe-source/recipe-reviser.js';
import { VersionReviser } from '../../version-reviser.js';
import { ReviseVersion, ReviseVersionHandler } from './revise-version.handler.js';

const cookbook = new GraphBuilder()
  .ingredient(1, 'Cream')
  .ingredient(2, 'Pasta')
  .component(20, 'Pesto', [])
  .component(21, 'Sauce', []).graph;

const PHOTO = '![](image:0f8fad5b-d9cb-469f-a165-70867728950e)';

const recipe: RevisionRecipe = {
  servings: 2,
  makeAheadMinutes: null,
  instructions: `1. Boil the pasta. ${PHOTO}\n2. Stir in the cream.`,
  lines: [
    { kind: 'item', item: { ref: { type: 'ingredient', id: 2 }, name: 'Pasta', isStaple: false }, quantity: 200, unit: 'g', note: null },
    { kind: 'item', item: { ref: { type: 'ingredient', id: 1 }, name: 'Cream', isStaple: false }, quantity: 1, unit: 'dl', note: null },
  ],
};

const plain = { isStaple: false, note: null, options: [] };

const revised: RevisedRecipe = {
  isChanged: true,
  reply: 'Swapped the cream for coconut milk.',
  versionName: 'With coconut milk',
  servings: 2,
  makeAheadMinutes: null,
  lines: [
    { ...plain, key: 'i2', name: 'Pasta', quantity: 200, unit: 'g' },
    { ...plain, key: null, name: 'Coconut milk', quantity: 1, unit: 'dl' },
  ],
  instructions: `1. Boil the pasta. ${PHOTO}\n2. Stir in the coconut milk. ![](https://made.up/photo.jpg)`,
};

const revising = async (result: RevisedRecipe) => {
  const reviser = { revise: vi.fn<RecipeReviser['revise']>().mockResolvedValue(result) };
  const ownership = { version: vi.fn().mockResolvedValue({ dish: { id: 21, name: 'Sauce' } }) } as unknown as CookbookOwnership;
  const graphs = { load: vi.fn().mockResolvedValue(cookbook) } as unknown as CookbookGraphRepository;
  const revision = await new ReviseVersionHandler(ownership, new VersionReviser(graphs, reviser)).execute(
    new ReviseVersion('user-1', 5, { request: 'No cream, please', recipe }),
  );
  return { reviser, revision };
};

describe('ReviseVersionHandler', () => {
  it('changes ingredients and method together, keeping photos the recipe had and naming new ingredients', async () => {
    const { revision } = await revising(revised);

    expect(revision.reply).toBe('Swapped the cream for coconut milk.');
    expect(revision.recipe.lines).toEqual([
      recipe.lines[0],
      { kind: 'item', item: { ref: null, name: 'Coconut milk', isStaple: false }, quantity: 1, unit: 'dl', note: null },
    ]);
    expect(revision.recipe.instructions).toBe(`1. Boil the pasta. ${PHOTO}\n2. Stir in the coconut milk.`);
  });

  it('uses what the cook has under the name, and never the component itself', async () => {
    const { reviser, revision } = await revising({
      ...revised,
      lines: [
        { ...plain, key: null, name: 'pesto', quantity: 0, unit: 'splash' },
        { ...plain, key: 'c21', name: 'Sauce', quantity: null, unit: null },
      ],
    });

    expect(reviser.revise.mock.calls[0]?.[1].catalogue.components).toEqual([{ id: 20, name: 'Pesto' }]);
    expect(revision.recipe.lines).toMatchObject([
      { item: { ref: { type: 'component', id: 20 }, name: 'Pesto' }, quantity: null, unit: null },
      { item: { ref: null, name: 'Sauce' } },
    ]);
  });

  it('keeps choices, each option once', async () => {
    const option = { isStaple: false, note: null, tier: 'best' } as const;
    const { revision } = await revising({
      ...revised,
      lines: [
        {
          ...plain,
          key: null,
          name: 'Base',
          quantity: null,
          unit: null,
          options: [
            { ...option, key: 'i1', name: 'Cream' },
            { ...option, key: null, name: 'cream' },
          ],
        },
      ],
    });

    expect(revision.recipe.lines).toMatchObject([{ kind: 'slot', slotName: 'Base', options: [{ item: { name: 'Cream' }, tier: 'best' }] }]);
    expect(revision.recipe.lines[0]).toHaveProperty('options.length', 1);
  });

  it('gives the recipe back untouched when nothing was changed', async () => {
    const { revision } = await revising({ ...revised, isChanged: false, reply: 'What should change?', lines: [] });

    expect(revision).toEqual({ isChanged: false, reply: 'What should change?', recipe });
  });
});
