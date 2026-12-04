import { describe, expect, it, vi } from 'vitest';
import { ConflictError } from '../../../../shared/errors/app-error.js';
import { inLang } from '../../../../shared/http/request-lang.js';
import type { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import type { IngredientsRepository } from '../../ingredients.repository.js';
import { CreateIngredient, CreateIngredientHandler } from './create-ingredient.handler.js';

const setup = () => {
  const ingredients = { insert: vi.fn().mockResolvedValue(7), hasNamed: vi.fn().mockResolvedValue(false) };
  const names = { fillMissingQuietly: vi.fn().mockResolvedValue(undefined) };
  const handler = new CreateIngredientHandler(ingredients as unknown as IngredientsRepository, names as unknown as IngredientNames);
  return { handler, ingredients, names };
};

describe('CreateIngredientHandler', () => {
  it('keeps the name as one in the cook’s language and works out the other', async () => {
    const { handler, ingredients, names } = setup();

    const created = await inLang('en', () => handler.execute(new CreateIngredient('user-1', { name: 'Garlic', isStaple: true })));

    expect(created).toEqual({ id: 7 });
    expect(ingredients.insert).toHaveBeenCalledWith({ userId: 'user-1', nameEn: 'Garlic', isStaple: true });
    expect(names.fillMissingQuietly).toHaveBeenCalledWith('user-1');
  });

  it('takes the name as Croatian by default', async () => {
    const { handler, ingredients } = setup();

    await handler.execute(new CreateIngredient('user-1', { name: 'Češnjak', isStaple: false }));

    expect(ingredients.insert).toHaveBeenCalledWith({ userId: 'user-1', nameHr: 'Češnjak', isStaple: false });
  });

  it('refuses a name the cook already has in either language', async () => {
    const { handler, ingredients } = setup();
    ingredients.hasNamed.mockResolvedValue(true);

    await expect(handler.execute(new CreateIngredient('user-1', { name: 'garlic', isStaple: false }))).rejects.toBeInstanceOf(
      ConflictError,
    );
    expect(ingredients.insert).not.toHaveBeenCalled();
  });
});
