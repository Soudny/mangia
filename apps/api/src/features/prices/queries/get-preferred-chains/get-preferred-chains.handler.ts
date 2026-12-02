import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { CHAINS } from '@mangia/contracts/chains';
import type { PreferredChainsDetails } from '@mangia/contracts/prices';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';

export class GetPreferredChains extends Query<PreferredChainsDetails> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(GetPreferredChains)
export class GetPreferredChainsHandler implements IQueryHandler<GetPreferredChains, PreferredChainsDetails> {
  constructor(private readonly preferredChains: PreferredChainsRepository) {}

  async execute({ userId }: GetPreferredChains): Promise<PreferredChainsDetails> {
    const preferred = await this.preferredChains.forUser(userId);
    return { chains: [...CHAINS], ...preferred };
  }
}
