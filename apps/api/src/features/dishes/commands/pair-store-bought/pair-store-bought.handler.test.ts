import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DishesRepository } from '../../dishes.repository.js';
import type { NewDishWriter } from '../../new-dish.writer.js';
import type { RecipeRefsRepository } from '../../recipe-refs.repository.js';
import { StoreBoughtWriter } from '../../store-bought.writer.js';
import { PairStoreBought, PairStoreBoughtHandler } from './pair-store-bought.handler.js';

type Existing = { id: number; kind: 'dish' | 'component'; storeBoughtIngredientId: number | null } | null;

const setup = ({
  dish = { id: 7, name: 'Bread', kind: 'component', storeBoughtIngredientId: null as number | null },
  boughtAs = null as number | null,
  named = null as Existing,
} = {}) => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((work: (executor: unknown) => Promise<unknown>) => work(tx)) };
  const ownership = {
    dish: vi.fn().mockResolvedValue(dish),
    ingredient: vi.fn().mockResolvedValue({ id: 40, nameHr: null, nameEn: 'Bread' }),
  };
  const dishes = {
    setStoreBought: vi.fn().mockResolvedValue(undefined),
    componentBoughtAs: vi.fn().mockResolvedValue(boughtAs),
  };
  const refs = { ingredientNamed: vi.fn().mockResolvedValue(40), dishNamed: vi.fn().mockResolvedValue(named) };
  const writer = { create: vi.fn().mockResolvedValue({ id: 12, versionId: 30 }) };
  const storeBought = new StoreBoughtWriter(
    dishes as unknown as DishesRepository,
    refs as unknown as RecipeRefsRepository,
    writer as unknown as NewDishWriter,
  );
  const handler = new PairStoreBoughtHandler(db as unknown as Db, ownership as unknown as CookbookOwnership, storeBought, {
    fillMissingQuietly: () => Promise.resolve(),
  } as unknown as IngredientNames);
  return { handler, tx, dishes, refs, writer };
};

const pair = (type: 'ingredient' | 'component', id: number) =>
  new PairStoreBought('user-1', { ref: { type, id }, versionName: 'Original' });

describe('PairStoreBoughtHandler', () => {
  it('gives a component the ingredient of its name to buy instead', async () => {
    const { handler, tx, dishes, refs } = setup();

    await expect(handler.execute(pair('component', 7))).resolves.toEqual({ id: 40 });

    expect(refs.ingredientNamed).toHaveBeenCalledWith(tx, 'user-1', 'Bread');
    expect(dishes.setStoreBought).toHaveBeenCalledWith(tx, 7, 40);
  });

  it('changes nothing for a component that is already paired', async () => {
    const { handler, dishes } = setup({ dish: { id: 7, name: 'Bread', kind: 'component', storeBoughtIngredientId: 41 } });

    await expect(handler.execute(pair('component', 7))).resolves.toEqual({ id: 41 });
    expect(dishes.setStoreBought).not.toHaveBeenCalled();
  });

  it('refuses a dish', async () => {
    const { handler } = setup({ dish: { id: 7, name: 'Burger', kind: 'dish', storeBoughtIngredientId: null } });

    await expect(handler.execute(pair('component', 7))).rejects.toMatchObject({ code: 'only_components_store_bought' });
  });

  it('refuses an ingredient that already stands in for another component', async () => {
    const { handler, dishes } = setup({ boughtAs: 9 });

    await expect(handler.execute(pair('component', 7))).rejects.toMatchObject({ code: 'already_exists' });
    expect(dishes.setStoreBought).not.toHaveBeenCalled();
  });

  it('creates a component to make an ingredient', async () => {
    const { handler, tx, dishes, writer } = setup();

    await expect(handler.execute(pair('ingredient', 40))).resolves.toEqual({ id: 12 });

    expect(writer.create).toHaveBeenCalledWith(tx, {
      userId: 'user-1',
      name: 'Bread',
      description: null,
      kind: 'component',
      versionName: 'Original',
    });
    expect(dishes.setStoreBought).toHaveBeenCalledWith(tx, 12, 40);
  });

  it('reuses an unpaired component of the same name', async () => {
    const { handler, tx, dishes, writer } = setup({ named: { id: 7, kind: 'component', storeBoughtIngredientId: null } });

    await expect(handler.execute(pair('ingredient', 40))).resolves.toEqual({ id: 7 });

    expect(writer.create).not.toHaveBeenCalled();
    expect(dishes.setStoreBought).toHaveBeenCalledWith(tx, 7, 40);
  });

  it('answers with the component an ingredient is already paired with', async () => {
    const { handler, dishes } = setup({ boughtAs: 7 });

    await expect(handler.execute(pair('ingredient', 40))).resolves.toEqual({ id: 7 });
    expect(dishes.setStoreBought).not.toHaveBeenCalled();
  });

  it('refuses when a dish already has the name', async () => {
    const { handler } = setup({ named: { id: 3, kind: 'dish', storeBoughtIngredientId: null } });

    await expect(handler.execute(pair('ingredient', 40))).rejects.toMatchObject({ code: 'already_exists' });
  });
});
