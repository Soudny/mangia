import { Logger } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ItemOptions, LinkedOption } from '@mangia/contracts/plan';
import { NotFoundError, PricesNotSetUpError, PricesUnavailableError } from '../../../../shared/errors/app-error.js';
import { PriceSource } from '../../../../shared/price-source/price-source.js';
import { CookingPlanReader } from '../../cooking-plan.reader.js';
import { alternativesAt, atChains } from '../../domain/item-options.js';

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

/** What one item of a cooking plan could be bought as at the plan's stores, found by any of its names. */
@QueryHandler(GetItemOptions)
export class GetItemOptionsHandler implements IQueryHandler<GetItemOptions, ItemOptions> {
  private readonly logger = new Logger(GetItemOptionsHandler.name);

  constructor(
    private readonly reader: CookingPlanReader,
    private readonly prices: PriceSource,
  ) {}

  async execute({ userId, planId, ingredientId }: GetItemOptions): Promise<ItemOptions> {
    const plan = await this.reader.load(userId, planId);
    const item = plan.items.find((candidate) => candidate.ingredientId === ingredientId);
    if (!item) throw new NotFoundError('Item');
    try {
      const [linked, found] = await Promise.all([
        Promise.all(
          item.products.map(async ({ ean, label }): Promise<LinkedOption> => {
            const product = await this.prices.getProduct(ean, plan.chains);
            const sold = product ? atChains(product, plan.chains) : null;
            return { ean, label, product: sold && sold.chains.length > 0 ? sold : null };
          }),
        ),
        this.prices.searchAnyName(item.searchNames, { chains: plan.chains, limit: SEARCH_LIMIT }),
      ]);
      const linkedEans = new Set(item.products.map((product) => product.ean));
      return { linked, alternatives: alternativesAt(found, plan.chains, linkedEans), note: null };
    } catch (error) {
      if (error instanceof PricesNotSetUpError) return { linked: [], alternatives: [], note: 'notConfigured' };
      if (!(error instanceof PricesUnavailableError)) throw error;
      this.logger.warn(`Item options failed: ${error.message}`);
      return { linked: [], alternatives: [], note: 'unavailable' };
    }
  }
}
