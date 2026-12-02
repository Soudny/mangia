import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { Product } from '@mangia/contracts/prices';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import { PriceSource } from '../../../../shared/price-source/price-source.js';
import { restrictToChains } from '../../domain/restrict-to-chains.js';

export class GetProduct extends Query<Product> {
  constructor(
    readonly userId: string,
    readonly ean: string,
  ) {
    super();
  }
}

@QueryHandler(GetProduct)
export class GetProductHandler implements IQueryHandler<GetProduct, Product> {
  constructor(
    private readonly prices: PriceSource,
    private readonly preferredChains: PreferredChainsRepository,
  ) {}

  async execute({ userId, ean }: GetProduct): Promise<Product> {
    const { effective } = await this.preferredChains.forUser(userId);
    const product = await this.prices.getProduct(ean, effective);
    if (!product) throw new NotFoundError('Product');
    return restrictToChains(product, effective);
  }
}
