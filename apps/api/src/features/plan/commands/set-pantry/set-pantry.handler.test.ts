import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import { ValidationError } from '../../../../shared/errors/app-error.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { PantryRepository } from '../../pantry.repository.js';
import { SetPantry, SetPantryHandler } from './set-pantry.handler.js';

const setup = () => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((run: (executor: unknown) => Promise<void>) => run(tx)) };
  const ownership = { refs: vi.fn().mockResolvedValue(undefined) };
  const pantries = { replace: vi.fn().mockResolvedValue(undefined) };
  const handler = new SetPantryHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    pantries as unknown as PantryRepository,
  );
  return { handler, tx, ownership, pantries };
};

describe('SetPantryHandler', () => {
  it('checks every item belongs to the user, then replaces the pantry in a transaction', async () => {
    const { handler, tx, ownership, pantries } = setup();
    const pantry = { ingredientIds: [1, 2], componentIds: [9] };

    await handler.execute(new SetPantry('user-1', pantry));

    expect(ownership.refs).toHaveBeenCalledWith('user-1', [
      { type: 'ingredient', id: 1 },
      { type: 'ingredient', id: 2 },
      { type: 'component', id: 9 },
    ]);
    expect(pantries.replace).toHaveBeenCalledWith(tx, 'user-1', pantry);
  });

  it('leaves the pantry alone when an item is unknown', async () => {
    const { handler, ownership, pantries } = setup();
    ownership.refs.mockRejectedValue(new ValidationError('unknown_reference', 'Unknown ingredient'));

    await expect(handler.execute(new SetPantry('user-1', { ingredientIds: [7], componentIds: [] }))).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(pantries.replace).not.toHaveBeenCalled();
  });
});
