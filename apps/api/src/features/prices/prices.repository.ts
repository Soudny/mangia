import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { userPreferredChains } from '../../shared/db/schema.js';

@Injectable()
export class PricesRepository {
  async replacePreferredChains(executor: DbExecutor, userId: string, chains: readonly string[]): Promise<void> {
    await executor.delete(userPreferredChains).where(eq(userPreferredChains.userId, userId));
    if (chains.length === 0) return;
    await executor
      .insert(userPreferredChains)
      .values(chains.map((chainCode) => ({ userId, chainCode })))
      .execute();
  }
}
