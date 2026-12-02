import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import { GetHealthHandler } from './get-health.handler.js';

const handlerWith = (execute: () => Promise<unknown>) => new GetHealthHandler({ execute } as unknown as Db);

describe('GetHealthHandler', () => {
  it('reports the database as up when it answers', async () => {
    const handler = handlerWith(vi.fn().mockResolvedValue({ rows: [] }));

    await expect(handler.execute()).resolves.toEqual({ isOk: true, database: 'up' });
  });

  it('reports the database as down instead of failing', async () => {
    const handler = handlerWith(vi.fn().mockRejectedValue(new Error('connection refused')));

    await expect(handler.execute()).resolves.toEqual({ isOk: false, database: 'down' });
  });
});
