import { describe, expect, it, vi } from 'vitest';
import type { CreateMatchupCommand } from '@mangia/contracts/lab';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import type { CookLogDish, LabRepository } from '../../lab.repository.js';
import { CreateMatchup, CreateMatchupHandler } from './create-matchup.handler.js';

const setup = (cooks: CookLogDish[]) => {
  const lab = { findCookLogDishes: vi.fn().mockResolvedValue(cooks), insertMatchup: vi.fn().mockResolvedValue(12) };
  const handler = new CreateMatchupHandler(lab as unknown as LabRepository);
  return { handler, lab };
};

const input: CreateMatchupCommand = { cookLogAId: 1, cookLogBId: 2, winner: 'a', criteria: ['taste'], notes: null };

describe('CreateMatchupHandler', () => {
  it('records a matchup between two cooks of the same dish', async () => {
    const { handler, lab } = setup([
      { id: 1, dishId: 5 },
      { id: 2, dishId: 5 },
    ]);

    const result = await handler.execute(new CreateMatchup('user-1', input));

    expect(result).toEqual({ id: 12 });
    expect(lab.findCookLogDishes).toHaveBeenCalledWith('user-1', [1, 2]);
    expect(lab.insertMatchup).toHaveBeenCalledWith({ userId: 'user-1', dishId: 5, ...input });
  });

  it('refuses cooks of different dishes', async () => {
    const { handler, lab } = setup([
      { id: 1, dishId: 5 },
      { id: 2, dishId: 6 },
    ]);

    await expect(handler.execute(new CreateMatchup('user-1', input))).rejects.toMatchObject({ code: 'cooks_must_share_dish' });
    expect(lab.insertMatchup).not.toHaveBeenCalled();
  });

  it('refuses a cook the user does not own', async () => {
    const { handler } = setup([{ id: 1, dishId: 5 }]);

    await expect(handler.execute(new CreateMatchup('user-1', input))).rejects.toBeInstanceOf(NotFoundError);
  });
});
