import { describe, expect, it, vi } from 'vitest';
import type { ComponentRecipe, NewDishLine } from '@mangia/contracts/dishes';
import type { Db } from '../../../../shared/db/db.module.js';
import { ConflictError } from '../../../../shared/errors/app-error.js';
import type { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DishPhotos } from '../../dish-photos.js';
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
    { fillMissingQuietly: () => Promise.resolve() } as unknown as IngredientNames,
  );
  const photos = {
    photo: vi.fn((_user: string, source: { kind: string } | null) => Promise.resolve(source ? PHOTO : null)),
    method: vi.fn((_user: string, instructions: string) => Promise.resolve(instructions)),
  };
  const handler = new CreateDishHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    writer,
    photos as unknown as DishPhotos,
  );
  return { handler, tx, ownership, dishes, versions, refs, photos };
};

const command = (lines: NewDishLine[]) =>
  new CreateDish(USER, {
    name: 'Fried chicken',
    description: null,
    kind: 'dish',
    course: 'main',
    versionName: 'Original',
    instructions: '1. Fry.',
    makeAheadMinutes: null,
    lines,
    image: null,
    sourceUrl: null,
  });

const PHOTO = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('CreateDishHandler', () => {
  it("saves the dish's photo and the method's linked photos before creating it", async () => {
    const { handler, photos, dishes, versions } = setup();
    const image = { kind: 'url', url: 'https://example.com/dish.jpg' } as const;

    await handler.execute(new CreateDish(USER, { ...command([]).input, image }));

    expect(photos.photo).toHaveBeenCalledWith(USER, image);
    expect(photos.method).toHaveBeenCalledWith(USER, '1. Fry.');
    expect(dishes.insert).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ imageId: PHOTO }));
    expect(versions.insert).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ instructions: '1. Fry.' }));
  });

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
      imageId: null,
      sourceUrl: null,
    });
    expect(versions.insert).toHaveBeenCalledWith(tx, {
      dishId: 1,
      name: 'Original',
      status: 'active',
      instructions: '1. Fry.',
      servings: undefined,
      makeAheadMinutes: null,
    });
    expect(dishes.setMainVersion).toHaveBeenCalledWith(tx, 1, 100);
    expect(versions.insertLines).not.toHaveBeenCalled();
  });

  it('keeps the link the dish was read from as its starting point', async () => {
    const { handler, tx, dishes } = setup();
    const sourceUrl = 'https://example.com/fried-chicken';

    await handler.execute(new CreateDish(USER, { ...command([]).input, sourceUrl }));

    expect(dishes.insert).toHaveBeenCalledWith(tx, expect.objectContaining({ sourceUrl }));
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
      imageId: null,
      sourceUrl: null,
    });
    expect(versions.insert).toHaveBeenNthCalledWith(2, tx, {
      dishId: 2,
      name: 'Original',
      status: 'active',
      instructions: undefined,
      servings: undefined,
      makeAheadMinutes: undefined,
    });
    expect(dishes.setMainVersion).toHaveBeenCalledWith(tx, 2, 101);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 100, [{ kind: 'item', ref: { type: 'component', id: 2 }, ...extras }]);
  });

  it('creates a new component with the recipe its line brings, and what that recipe names', async () => {
    const { handler, tx, dishes, versions, refs, photos, ownership } = setup();
    const recipe: ComponentRecipe = {
      instructions: '1. Knead. [wait 2h] ![](https://example.com/knead.jpg)',
      servings: 4,
      makeAheadMinutes: 1440,
      lines: [
        {
          target: { kind: 'new', type: 'ingredient', name: 'Flour', isStaple: true, canBuyToo: false },
          ...extras,
          quantity: 500,
          unit: 'g',
        },
        { target: { kind: 'existing', ref: { type: 'ingredient', id: 7 } }, ...extras },
      ],
    };
    photos.method.mockImplementation((_user: string, instructions: string) =>
      Promise.resolve(instructions.replace(/!\[\]\(https:[^)]+\)/, '![](image:saved)')),
    );

    await handler.execute(
      command([
        { target: { kind: 'new', type: 'component', name: 'Pizza dough', isStaple: false, canBuyToo: false, recipe }, ...extras },
        { target: { kind: 'new', type: 'ingredient', name: 'flour', isStaple: false, canBuyToo: false }, ...extras },
      ]),
    );

    expect(ownership.refs).toHaveBeenCalledWith(USER, [{ type: 'ingredient', id: 7 }]);
    expect(versions.insert).toHaveBeenNthCalledWith(2, tx, {
      dishId: 2,
      name: 'Original',
      status: 'active',
      instructions: '1. Knead. [wait 2h] ![](image:saved)',
      servings: 4,
      makeAheadMinutes: 1440,
    });
    expect(refs.ingredientNamed).toHaveBeenCalledTimes(1);
    expect(refs.ingredientNamed).toHaveBeenCalledWith(tx, USER, 'Flour', true);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 101, [
      { kind: 'item', ref: { type: 'ingredient', id: 50 }, ...extras, quantity: 500, unit: 'g' },
      { kind: 'item', ref: { type: 'ingredient', id: 7 }, ...extras },
    ]);
    expect(versions.insertLines).toHaveBeenLastCalledWith(tx, 100, [
      { kind: 'item', ref: { type: 'component', id: 2 }, ...extras },
      { kind: 'item', ref: { type: 'ingredient', id: 50 }, ...extras },
    ]);
    expect(dishes.insert).toHaveBeenCalledTimes(2);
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
