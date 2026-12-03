import { describe, expect, it, vi } from 'vitest';
import type { NewDishLine } from '@mangia/contracts/dishes';
import type { Db } from '../../../../shared/db/db.module.js';
import { ConflictError } from '../../../../shared/errors/app-error.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DishesRepository } from '../../dishes.repository.js';
import { NewDishWriter } from '../../new-dish.writer.js';
import type { RecipeRefsRepository } from '../../recipe-refs.repository.js';
import type { VersionsRepository } from '../../versions.repository.js';
import { CreateDish, CreateDishHandler } from './create-dish.handler.js';

const USER = 'user-1';
const extras = { quantity: null, unit: null, note: null };

const setup = (dishNamed: { id: number; kind: 'dish' | 'component'; storeBoughtIngredientId?: number | null } | null = null) => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((work: (executor: unknown) => Promise<unknown>) => work(tx)) };
  const ownership = { refs: vi.fn().mockResolvedValue(undefined) };
  let nextDishId = 1;
  let nextVersionId = 100;
  const dishes = {
    insert: vi.fn(() => Promise.resolve(nextDishId++)),
    setMainVersion: vi.fn().mockResolvedValue(undefined),
    componentBoughtAs: vi.fn().mockResolvedValue(null),
    setStoreBought: vi.fn().mockResolvedValue(undefined),
  };
  const versions = {
    insert: vi.fn(() => Promise.resolve(nextVersionId++)),
    insertLines: vi.fn().mockResolvedValue(undefined),
  };
  const refs = {
    ingredientNamed: vi.fn().mockResolvedValue(50),
    dishNamed: vi.fn().mockResolvedValue(dishNamed),
  };
  const writer = new NewDishWriter(
    dishes as unknown as DishesRepository,
    versions as unknown as VersionsRepository,
    refs as unknown as RecipeRefsRepository,
  );
  const handler = new CreateDishHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    writer,
    versions as unknown as VersionsRepository,
  );
  return { handler, tx, ownership, dishes, versions, refs };
};

const command = (lines: NewDishLine[]) =>
  new CreateDish(USER, {
    name: 'Fried chicken',
    description: null,
    kind: 'dish',
    course: 'main',
    versionName: 'Original',
    instructions: '1. Fry.',
    lines,
  });

describe('CreateDishHandler', () => {
  it('creates the dish with its first version as the main one', async () => {
    const { handler, tx, dishes, versions } = setup();

    const result = await handler.execute(command([]));

    expect(result).toEqual({ id: 1 });
    expect(dishes.insert).toHaveBeenCalledWith(tx, {
      userId: USER,
      name: 'Fried chicken',
      description: null,
      kind: 'dish',
      course: 'main',
    });
    expect(versions.insert).toHaveBeenCalledWith(tx, {
      dishId: 1,
      name: 'Original',
      status: 'active',
      instructions: '1. Fry.',
      servings: undefined,
    });
    expect(dishes.setMainVersion).toHaveBeenCalledWith(tx, 1, 100);
    expect(versions.insertLines).not.toHaveBeenCalled();
  });

  it('adds lines for what the cook has, after checking it is theirs', async () => {
    const { handler, tx, ownership, versions } = setup();

    await handler.execute(
      command([{ target: { kind: 'existing', ref: { type: 'ingredient', id: 7 } }, quantity: 2, unit: 'kg', note: null }]),
    );

    expect(ownership.refs).toHaveBeenCalledWith(USER, [{ type: 'ingredient', id: 7 }]);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 100, [
      { kind: 'item', ref: { type: 'ingredient', id: 7 }, quantity: 2, unit: 'kg', note: null },
    ]);
  });

  it('creates a new ingredient once, even when two lines name it', async () => {
    const { handler, tx, refs, versions } = setup();

    await handler.execute(
      command([
        { target: { kind: 'new', type: 'ingredient', name: 'Miso', isStaple: false, canBuyToo: false }, ...extras },
        { target: { kind: 'new', type: 'ingredient', name: 'miso', isStaple: false, canBuyToo: false }, ...extras, note: 'for the gravy' },
      ]),
    );

    expect(refs.ingredientNamed).toHaveBeenCalledTimes(1);
    expect(refs.ingredientNamed).toHaveBeenCalledWith(tx, USER, 'Miso', false);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 100, [
      { kind: 'item', ref: { type: 'ingredient', id: 50 }, ...extras },
      { kind: 'item', ref: { type: 'ingredient', id: 50 }, ...extras, note: 'for the gravy' },
    ]);
  });

  it('creates a new component by name only, with an empty main version', async () => {
    const { handler, tx, dishes, versions } = setup();

    await handler.execute(
      command([{ target: { kind: 'new', type: 'component', name: 'Chicken stock', isStaple: false, canBuyToo: false }, ...extras }]),
    );

    expect(dishes.insert).toHaveBeenNthCalledWith(2, tx, {
      userId: USER,
      name: 'Chicken stock',
      description: null,
      kind: 'component',
      course: null,
    });
    expect(versions.insert).toHaveBeenNthCalledWith(2, tx, {
      dishId: 2,
      name: 'Original',
      status: 'active',
      instructions: undefined,
      servings: undefined,
    });
    expect(dishes.setMainVersion).toHaveBeenCalledWith(tx, 2, 101);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 100, [{ kind: 'item', ref: { type: 'component', id: 2 }, ...extras }]);
  });

  it('uses a component that already has the name', async () => {
    const { handler, tx, dishes, versions } = setup({ id: 40, kind: 'component' });

    await handler.execute(
      command([{ target: { kind: 'new', type: 'component', name: 'pesto', isStaple: false, canBuyToo: false }, ...extras }]),
    );

    expect(dishes.insert).toHaveBeenCalledTimes(1);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 100, [{ kind: 'item', ref: { type: 'component', id: 40 }, ...extras }]);
  });

  it('refuses a component named like an existing dish', async () => {
    const { handler } = setup({ id: 40, kind: 'dish' });

    const result = handler.execute(
      command([{ target: { kind: 'new', type: 'component', name: 'Lasagne', isStaple: false, canBuyToo: false }, ...extras }]),
    );

    await expect(result).rejects.toBeInstanceOf(ConflictError);
  });

  it('adds a new ingredient as a staple when the cook says so', async () => {
    const { handler, tx, refs } = setup();

    await handler.execute(
      command([{ target: { kind: 'new', type: 'ingredient', name: 'Salt', isStaple: true, canBuyToo: false }, ...extras }]),
    );

    expect(refs.ingredientNamed).toHaveBeenCalledWith(tx, USER, 'Salt', true);
  });

  it('lets a new component be bought too, linking the ingredient of its name', async () => {
    const { handler, tx, dishes, refs } = setup();

    await handler.execute(
      command([{ target: { kind: 'new', type: 'component', name: 'Bread', isStaple: false, canBuyToo: true }, ...extras }]),
    );

    expect(refs.ingredientNamed).toHaveBeenCalledWith(tx, USER, 'Bread');
    expect(dishes.setStoreBought).toHaveBeenCalledWith(tx, 2, 50);
  });
});
