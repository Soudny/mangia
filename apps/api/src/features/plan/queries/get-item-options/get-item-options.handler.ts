import { Logger } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ItemOptions } from '@mangia/contracts/plan';
import type { Product } from '@mangia/contracts/prices';
import { NotFoundError, PricesNotSetUpError, PricesUnavailableError } from '../../../../shared/errors/app-error.js';
import { PriceSource } from '../../../../shared/price-source/price-source.js';
import { alternativesAt, atChains } from '../../domain/item-options.js';
import { ShoppingPlanReader } from '../../shopping-plan.reader.js';

export class GetItemOptions extends Query<ItemOptions> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly ingredientId: number,
  ) {
    super();
  }
}

const SEARCH_LIMIT = 20;

/** What one item of a shopping plan could be bought as at the plan's stores. */
@QueryHandler(GetItemOptions)
export class GetItemOptionsHandler implements IQueryHandler<GetItemOptions, ItemOptions> {
  private readonly logger = new Logger(GetItemOptionsHandler.name);

  constructor(
    private readonly reader: ShoppingPlanReader,
    private readonly prices: PriceSource,
  ) {}

  async execute({ userId, planId, ingredientId }: GetItemOptions): Promise<ItemOptions> {
    const plan = await this.reader.load(userId, planId);
    const item = plan.items.find((candidate) => candidate.ingredientId === ingredientId);
    if (!item) throw new NotFoundError('Item');
    try {
      const [linked, found] = await Promise.all([
        item.productEan ? this.prices.getProduct(item.productEan, plan.chains) : null,
        this.search(item.name, plan.chains),
      ]);
      return {
        product: linked ? atChains(linked, plan.chains) : null,
        alternatives: alternativesAt(found, plan.chains, item.productEan),
        note: null,
      };
    } catch (error) {
      if (error instanceof PricesNotSetUpError) return { product: null, alternatives: [], note: 'notConfigured' };
      if (!(error instanceof PricesUnavailableError)) throw error;
      this.logger.warn(`Item options failed: ${error.message}`);
      return { product: null, alternatives: [], note: 'unavailable' };
    }
  }

  private search(q: string, chains: readonly string[]): Promise<Product[]> {
    return q.trim().length < 2 ? Promise.resolve([]) : this.prices.searchProducts({ q, chains, limit: SEARCH_LIMIT });
  }
}
