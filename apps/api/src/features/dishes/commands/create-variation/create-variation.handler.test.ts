import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DishesRepository } from '../../dishes.repository.js';
import type { VersionsRepository } from '../../versions.repository.js';
import { CreateVariation, CreateVariationHandler } from './create-variation.handler.js';

const LINES = [{ kind: 'item', ref: { type: 'ingredient', id: 1 }, quantity: 2, unit: 'g', note: null }];

const setup = (storeBought = new Map<number, number>()) => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((work: (executor: unknown) => Promise<unknown>) => work(tx)) };
  const ownership = {
    version: vi.fn().mockResolvedValue({ dish: { id: 3 }, version: { id: 5, name: 'Original', instructions: 'Stir', servings: 4 } }),
  };
  const versions = {
    countForDish: vi.fn().mockResolvedValue(2),
    insert: vi.fn().mockResolvedValue(9),
    readLines: vi.fn().mockResolvedValue(LINES),
    insertLines: vi.fn().mockResolvedValue(undefined),
  };
  const dishes = { storeBoughtOf: vi.fn().mockResolvedValue(storeBought) };
  const handler = new CreateVariationHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    versions as unknown as VersionsRepository,
    dishes as unknown as DishesRepository,
  );
  return { handler, tx, versions, dishes };
};

describe('CreateVariationHandler', () => {
  it('copies the version into a new experimental one', async () => {
    const { handler, tx, versions } = setup();

    const result = await handler.execute(new CreateVariation('user-1', 5, undefined));

    expect(result).toEqual({ id: 9 });
    expect(versions.insert).toHaveBeenCalledWith(tx, {
      dishId: 3,
      parentVersionId: 5,
      name: 'Original #3',
      instructions: 'Stir',
      servings: 4,
      status: 'experimental',
    });
    expect(versions.readLines).toHaveBeenCalledWith(tx, 5);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 9, LINES);
  });

  it('uses the given name', async () => {
    const { handler, tx, versions } = setup();

    await handler.execute(new CreateVariation('user-1', 5, 'Spicy'));

    expect(versions.insert).toHaveBeenCalledWith(tx, expect.objectContaining({ name: 'Spicy' }));
  });

  it('buys the listed components instead of making them', async () => {
    const madeBread = { kind: 'item', ref: { type: 'component', id: 7 }, quantity: 2, unit: 'slice', note: null };
    const { handler, tx, versions, dishes } = setup(new Map([[7, 40]]));
    versions.readLines.mockResolvedValue([madeBread]);

    await handler.execute(new CreateVariation('user-1', 5, 'Store-bought bread', [7]));

    expect(dishes.storeBoughtOf).toHaveBeenCalledWith(tx, 'user-1', [7]);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, 9, [{ ...madeBread, ref: { type: 'ingredient', id: 40 } }]);
  });

  it('refuses a component without a store-bought alternative', async () => {
    const { handler, versions } = setup();

    await expect(handler.execute(new CreateVariation('user-1', 5, undefined, [7]))).rejects.toMatchObject({ code: 'no_store_bought' });
    expect(versions.insert).not.toHaveBeenCalled();
  });
});
