import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { CHAIN_CODES } from '@mangia/contracts/chains';
import type { PreferredChains } from '@mangia/contracts/prices';
import { DB, type DbExecutor } from '../db/db.module.js';
import { userPreferredChains } from '../db/schema.js';

@Injectable()
export class PreferredChainsRepository {
  constructor(@Inject(DB) private readonly db: DbExecutor) {}

  async forUser(userId: string): Promise<PreferredChains> {
    const rows = await this.db
      .select({ chainCode: userPreferredChains.chainCode })
      .from(userPreferredChains)
      .where(eq(userPreferredChains.userId, userId));
    const picked = new Set(rows.map((row) => row.chainCode));
    const selected = CHAIN_CODES.filter((code) => picked.has(code));
    return selected.length > 0
      ? { selected, effective: selected, isUsingAll: false }
      : { selected: [], effective: [...CHAIN_CODES], isUsingAll: true };
  }
}
