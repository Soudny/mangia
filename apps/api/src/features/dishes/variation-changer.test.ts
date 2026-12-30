import { describe, expect, it, vi } from 'vitest';
import { comp, GraphBuilder, item } from '../../shared/cookbook-graph/testing/test-graph.js';
import type { DbExecutor } from '../../shared/db/db.module.js';
import type { IngredientNames } from '../../shared/ingredient-names/ingredient-names.js';
import type { RecipeRefsRepository } from './recipe-refs.repository.js';
import { VariationChanger } from './variation-changer.js';
import type { VersionLinesReader } from './version-lines.reader.js';
import type { VersionReviser } from './version-reviser.js';

const cream = { kind: 'item', ref: { type: 'ingredient', id: 1, name: 'Cream' }, quantity: 1, unit: 'dl', note: null };
const extras = { quantity: 1, unit: 'dl', note: null };
const coconut = { ref: null, name: 'Coconut milk', isStaple: false };
const original = { dish: { id: 20, name: 'Pesto' }, version: { id: 5, servings: 2, makeAheadMinutes: null, instructions: 'Stir' } };

const setup = (revision: object) => {
  // Pizza (21) uses pesto (20), so pesto can't use pizza.
  const graph = new GraphBuilder()
    .ingredient(1, 'Cream')
    .component(20, 'Pesto', [])
    .component(21, 'Pizza', [item(comp(20))]).graph;
  const reviser = { revise: vi.fn().mockResolvedValue({ revision, versionName: 'With coconut milk', graph }) };
  const refs = { ingredientNamed: vi.fn().mockResolvedValue(12) };
  const changer = new VariationChanger(
    { read: vi.fn().mockResolvedValue([cream]) } as unknown as VersionLinesReader,
    reviser as unknown as VersionReviser,
    refs as unknown as RecipeRefsRepository,
    {} as unknown as IngredientNames,
  );
  return { changer, reviser, refs };
};

const recipeWith = (lines: object[]) => ({ servings: 2, makeAheadMinutes: null, instructions: 'Stir', lines });

describe('VariationChanger', () => {
  it('changes the recipe as it is saved', async () => {
    const recipe = recipeWith([{ kind: 'item', item: coconut, ...extras }]);
    const { changer, reviser } = setup({ isChanged: true, reply: 'Done.', recipe });

    await expect(changer.change('user-1', original, 'No cream')).resolves.toEqual({ recipe, versionName: 'With coconut milk' });
    expect(reviser.revise).toHaveBeenCalledWith('user-1', original.dish, {
      request: 'No cream',
      recipe: recipeWith([{ kind: 'item', item: { ref: { type: 'ingredient', id: 1 }, name: 'Cream', isStaple: false }, ...extras }]),
    });
  });

  it('says why when nothing was changed', async () => {
    const { changer } = setup({ isChanged: false, reply: 'What should change?', recipe: recipeWith([]) });

    await expect(changer.change('user-1', original, 'hm')).rejects.toMatchObject({ params: { reason: 'What should change?' } });
  });

  it('refuses a recipe that would contain itself', async () => {
    const pizza = { ref: { type: 'component', id: 21 }, name: 'Pizza', isStaple: false };
    const { changer } = setup({ isChanged: true, reply: '', recipe: recipeWith([{ kind: 'item', item: pizza, ...extras }]) });

    await expect(changer.change('user-1', original, 'Add pizza')).rejects.toMatchObject({ code: 'recipe_loop' });
  });

  it('adds new ingredients for lines and options', async () => {
    const { changer, refs } = setup({});
    const tx = {} as DbExecutor;

    const lines = await changer.lines(tx, 'user-1', [
      { kind: 'slot', slotName: 'Base', ...extras, options: [{ item: coconut, tier: 'best', note: null }] },
      { kind: 'item', item: { ref: { type: 'ingredient', id: 1 }, name: 'Cream', isStaple: false }, ...extras },
    ]);

    expect(refs.ingredientNamed).toHaveBeenCalledExactlyOnceWith(tx, 'user-1', 'Coconut milk', false);
    expect(lines).toEqual([
      { kind: 'slot', slotName: 'Base', ...extras, options: [{ ref: { type: 'ingredient', id: 12 }, tier: 'best', note: null }] },
      { kind: 'item', ref: { type: 'ingredient', id: 1 }, ...extras },
    ]);
  });
});
