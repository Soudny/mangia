import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { IngredientsRepository } from '../../ingredients.repository.js';
import { UpdateIngredient, UpdateIngredientHandler } from './update-ingredient.handler.js';

const setup = () => {
  const ownership = { ingredient: vi.fn().mockResolvedValue({}) };
  const ingredients = { update: vi.fn().mockResolvedValue(undefined) };
  const handler = new UpdateIngredientHandler(ownership as unknown as CookbookOwnership, ingredients as unknown as IngredientsRepository);
  return { handler, ownership, ingredients };
};

describe('UpdateIngredientHandler', () => {
  it('updates an ingredient the user owns', async () => {
    const { handler, ownership, ingredients } = setup();

    await handler.execute(new UpdateIngredient('user-1', 4, { name: 'Basil' }));

    expect(ownership.ingredient).toHaveBeenCalledWith('user-1', 4);
    expect(ingredients.update).toHaveBeenCalledWith(4, { name: 'Basil' });
  });

  it('skips the write when nothing changed', async () => {
    const { handler, ingredients } = setup();

    await handler.execute(new UpdateIngredient('user-1', 4, {}));

    expect(ingredients.update).not.toHaveBeenCalled();
  });

  it("refuses another user's ingredient", async () => {
    const { handler, ownership, ingredients } = setup();
    ownership.ingredient.mockRejectedValue(new NotFoundError('Ingredient'));

    await expect(handler.execute(new UpdateIngredient('user-2', 4, { name: 'Basil' }))).rejects.toBeInstanceOf(NotFoundError);
    expect(ingredients.update).not.toHaveBeenCalled();
  });
});
