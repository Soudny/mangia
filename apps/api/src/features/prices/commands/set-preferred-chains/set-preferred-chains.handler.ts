import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { SetPreferredChainsCommand } from '@mangia/contracts/prices';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { PricesRepository } from '../../prices.repository.js';

export class SetPreferredChains extends Command<void> {
  constructor(
    readonly userId: string,
    readonly input: SetPreferredChainsCommand,
  ) {
    super();
  }
}

@CommandHandler(SetPreferredChains)
export class SetPreferredChainsHandler implements ICommandHandler<SetPreferredChains, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly prices: PricesRepository,
  ) {}

  async execute({ userId, input }: SetPreferredChains): Promise<void> {
    await this.db.transaction(async (tx) => {
      await this.prices.replacePreferredChains(tx, userId, input.chains);
    });
  }
}
