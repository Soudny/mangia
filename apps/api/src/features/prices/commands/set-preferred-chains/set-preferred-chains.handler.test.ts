import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import { SetPreferredChains, SetPreferredChainsHandler } from './set-preferred-chains.handler.js';

describe('SetPreferredChainsHandler', () => {
  it('replaces the chains inside one transaction', async () => {
    const tx = { name: 'tx' };
    const db = { transaction: vi.fn(async (run: (executor: unknown) => Promise<void>) => run(tx)) };
    const prices = { replacePreferredChains: vi.fn().mockResolvedValue(undefined) };
    const handler = new SetPreferredChainsHandler(db as unknown as Db, prices);

    await handler.execute(new SetPreferredChains('user-1', { chains: ['konzum'] }));

    expect(db.transaction).toHaveBeenCalledTimes(1);
    expect(prices.replacePreferredChains).toHaveBeenCalledWith(tx, 'user-1', ['konzum']);
  });
});
