import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DeletedDishesRepository } from '../../deleted-dishes.repository.js';
import type { DishesRepository } from '../../dishes.repository.js';
import { DeleteDish, DeleteDishHandler } from './delete-dish.handler.js';

const USER = 'user-1';

describe('DeleteDishHandler', () => {
  it('deletes the dish and keeps its name, link and the reason it went', async () => {
    const tx = {};
    const db = { transaction: vi.fn((work: (executor: unknown) => Promise<void>) => work(tx)) };
    const ownership = {
      dish: vi.fn().mockResolvedValue({ id: 3, name: 'Pesto', kind: 'component', sourceUrl: 'https://example.com/pesto' }),
    };
    const dishes = { setMainVersion: vi.fn().mockResolvedValue(undefined), delete: vi.fn().mockResolvedValue(undefined) };
    const deleted = { record: vi.fn().mockResolvedValue(undefined) };
    const handler = new DeleteDishHandler(
      db as unknown as Db,
      ownership as unknown as CookbookOwnership,
      dishes as unknown as DishesRepository,
      deleted as unknown as DeletedDishesRepository,
    );

    await handler.execute(new DeleteDish(USER, 3, 'Too much garlic'));

    expect(ownership.dish).toHaveBeenCalledWith(USER, 3);
    expect(dishes.delete).toHaveBeenCalledWith(tx, 3);
    expect(deleted.record).toHaveBeenCalledWith(tx, {
      userId: USER,
      name: 'Pesto',
      kind: 'component',
      reason: 'Too much garlic',
      sourceUrl: 'https://example.com/pesto',
    });
  });
});
