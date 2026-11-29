import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { CHAIN_CODES } from '../../shared/chains.js';
import type { PreferredChains } from '../../shared/prices.js';
import { DB, type Db } from '../db/db.module.js';
import { userPreferredChains } from '../db/schema.js';

/** Reads a user's chain choice; shared by price search and shopping plans. */
@Injectable()
export class PreferredChainsRepo {
  constructor(@Inject(DB) private readonly db: Db) {}

  async forUser(userId: string): Promise<PreferredChains> {
    const rows = await this.db
      .select({ chainCode: userPreferredChains.chainCode })
      .from(userPreferredChains)
      .where(eq(userPreferredChains.userId, userId));
    // Keep the hardcoded list order and drop codes that are no longer offered.
    const picked = new Set(rows.map((r) => r.chainCode));
    const selected = CHAIN_CODES.filter((c) => picked.has(c));
    return selected.length > 0
      ? { selected, effective: selected, usingAll: false }
      : { selected: [], effective: [...CHAIN_CODES], usingAll: true };
  }
}
