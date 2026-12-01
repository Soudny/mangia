import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { PreferredChains, PriceStatus, Product } from '../../shared/prices.js';
import { PriceSource } from './price-source.js';
import { PreferredChainsRepo } from './preferred-chains.repo.js';

export class GetPriceStatusQuery extends Query<PriceStatus> {}

@QueryHandler(GetPriceStatusQuery)
export class GetPriceStatusHandler implements IQueryHandler<GetPriceStatusQuery, PriceStatus> {
  constructor(private readonly prices: PriceSource) {}

  async execute(): Promise<PriceStatus> {
    return { configured: this.prices.isConfigured, source: this.prices.kind, asOf: this.prices.asOf() };
  }
}

export class GetPreferredChainsQuery extends Query<PreferredChains> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(GetPreferredChainsQuery)
export class GetPreferredChainsHandler implements IQueryHandler<GetPreferredChainsQuery, PreferredChains> {
  constructor(private readonly repo: PreferredChainsRepo) {}

  execute({ userId }: GetPreferredChainsQuery): Promise<PreferredChains> {
    return this.repo.forUser(userId);
  }
}

/** Product search limited to the user's chains, cheapest first within each product. */
export class SearchProductsQuery extends Query<Product[]> {
  constructor(
    readonly userId: string,
    readonly q: string,
    readonly limit: number,
  ) {
    super();
  }
}

@QueryHandler(SearchProductsQuery)
export class SearchProductsHandler implements IQueryHandler<SearchProductsQuery, Product[]> {
  constructor(
    private readonly prices: PriceSource,
    private readonly repo: PreferredChainsRepo,
  ) {}

  async execute({ userId, q, limit }: SearchProductsQuery): Promise<Product[]> {
    const { effective } = await this.repo.forUser(userId);
    const products = await this.prices.searchProducts({ q, chains: effective, limit });
    return products.map((p) => restrictToChains(p, effective)).filter((p) => p.chains.length > 0);
  }
}

export class GetProductQuery extends Query<Product | null> {
  constructor(
    readonly userId: string,
    readonly ean: string,
  ) {
    super();
  }
}

@QueryHandler(GetProductQuery)
export class GetProductHandler implements IQueryHandler<GetProductQuery, Product | null> {
  constructor(
    private readonly prices: PriceSource,
    private readonly repo: PreferredChainsRepo,
  ) {}

  async execute({ userId, ean }: GetProductQuery): Promise<Product | null> {
    const { effective } = await this.repo.forUser(userId);
    const product = await this.prices.getProduct(ean, effective);
    return product && restrictToChains(product, effective);
  }
}

/** Keeps only the given chains (the API filter is trusted but not relied on) and sorts cheapest first. */
export function restrictToChains(product: Product, chains: readonly string[]): Product {
  const allowed = new Set(chains);
  return {
    ...product,
    chains: product.chains.filter((c) => allowed.has(c.chain)).sort((a, b) => a.minCents - b.minCents),
  };
}
