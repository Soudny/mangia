import { describe, expect, it, vi } from 'vitest';
import { ConflictError, NotFoundError } from '../../../../shared/errors/app-error.js';
import type { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { IngredientsRepository } from '../../ingredients.repository.js';
import { UpdateIngredient, UpdateIngredientHandler } from './update-ingredient.handler.js';

const setup = () => {
  const ownership = { ingredient: vi.fn().mockResolvedValue({ nameHr: 'Bosiljak', nameEn: 'Basil' }) };
  const ingredients = { update: vi.fn().mockResolvedValue(undefined), hasNamed: vi.fn().mockResolvedValue(false) };
  const names = { fillMissingQuietly: vi.fn().mockResolvedValue(undefined) };
  const handler = new UpdateIngredientHandler(
    ownership as unknown as CookbookOwnership,
    ingredients as unknown as IngredientsRepository,
    names as unknown as IngredientNames,
  );
  return { handler, ownership, ingredients, names };
};

describe('UpdateIngredientHandler', () => {
  it('renames an ingredient the user owns and works out a cleared name again', async () => {
    const { handler, ownership, ingredients, names } = setup();

    await handler.execute(new UpdateIngredient('user-1', 4, { nameHr: 'Origano', nameEn: null }));

    expect(ownership.ingredient).toHaveBeenCalledWith('user-1', 4);
    expect(ingredients.hasNamed).toHaveBeenCalledWith('user-1', ['Origano'], 4);
    expect(ingredients.update).toHaveBeenCalledWith(4, { nameHr: 'Origano', nameEn: null });
    expect(names.fillMissingQuietly).toHaveBeenCalledWith('user-1');
  });

  it('keeps the other name when one or the staple flag change', async () => {
    const { handler, ingredients, names } = setup();

    await handler.execute(new UpdateIngredient('user-1', 4, { nameEn: 'Sweet basil', isStaple: true }));

    expect(ingredients.update).toHaveBeenCalledWith(4, { nameEn: 'Sweet basil', isStaple: true });
    expect(names.fillMissingQuietly).not.toHaveBeenCalled();
  });

  it('refuses a name another ingredient goes by', async () => {
    const { handler, ingredients } = setup();
    ingredients.hasNamed.mockResolvedValue(true);

    await expect(handler.execute(new UpdateIngredient('user-1', 4, { nameEn: 'Oregano' }))).rejects.toBeInstanceOf(ConflictError);
    expect(ingredients.update).not.toHaveBeenCalled();
  });

  it('skips the write when nothing changed', async () => {
    const { handler, ingredients } = setup();

    await handler.execute(new UpdateIngredient('user-1', 4, {}));

    expect(ingredients.update).not.toHaveBeenCalled();
  });

  it("refuses another user's ingredient", async () => {
    const { handler, ownership, ingredients } = setup();
    ownership.ingredient.mockRejectedValue(new NotFoundError('Ingredient'));

    await expect(handler.execute(new UpdateIngredient('user-2', 4, { nameEn: 'Basil' }))).rejects.toBeInstanceOf(NotFoundError);
    expect(ingredients.update).not.toHaveBeenCalled();
  });
});
