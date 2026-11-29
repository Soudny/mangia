import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { PreferredChains } from '../../shared/prices.js';
import { DB, type Db } from '../db/db.module.js';
import { userPreferredChains } from '../db/schema.js';
import { PreferredChainsRepo } from './preferred-chains.repo.js';

/** Replaces the chains the user shops at (empty = all chains). */
export class SetPreferredChainsCommand extends Command<PreferredChains> {
  constructor(
    readonly userId: string,
    readonly chains: string[],
  ) {
    super();
  }
}

@CommandHandler(SetPreferredChainsCommand)
export class SetPreferredChainsHandler implements ICommandHandler<SetPreferredChainsCommand, PreferredChains> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly repo: PreferredChainsRepo,
  ) {}

  async execute({ userId, chains }: SetPreferredChainsCommand): Promise<PreferredChains> {
    await this.db.transaction(async (tx) => {
      await tx.delete(userPreferredChains).where(eq(userPreferredChains.userId, userId));
      if (chains.length > 0) {
        await tx.insert(userPreferredChains).values(chains.map((chainCode) => ({ userId, chainCode })));
      }
    });
    return this.repo.forUser(userId);
  }
}
