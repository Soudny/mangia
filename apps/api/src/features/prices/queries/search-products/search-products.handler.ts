import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { Product, SearchProductsQuery } from '@mangia/contracts/prices';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import { PriceSource } from '../../../../shared/price-source/price-source.js';
import { restrictToChains } from '../../domain/restrict-to-chains.js';

export class SearchProducts extends Query<Product[]> {
  constructor(
    readonly userId: string,
    readonly search: SearchProductsQuery,
  ) {
    super();
  }
}

/** Searches store products at the cook's chains, by a name and any other names it goes by. */
@QueryHandler(SearchProducts)
export class SearchProductsHandler implements IQueryHandler<SearchProducts, Product[]> {
  constructor(
    private readonly prices: PriceSource,
    private readonly preferredChains: PreferredChainsRepository,
  ) {}

  async execute({ userId, search }: SearchProducts): Promise<Product[]> {
    const { effective } = await this.preferredChains.forUser(userId);
    const products = await this.prices.searchAnyName([search.q, ...search.also], { chains: effective, limit: search.limit });
    return products.map((product) => restrictToChains(product, effective)).filter((product) => product.chains.length > 0);
  }
}
