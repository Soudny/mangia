import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { GetStorePlansQuery, StorePlansResult } from '@mangia/contracts/plan';
import { CookingPlanReader } from '../../cooking-plan.reader.js';
import { itemsToBuy } from '../../domain/shopping-list.js';
import { planShopping, unpricedItems, type PricedItem } from '../../domain/shopping.js';
import { ShoppingPrices } from '../../shopping-prices.js';

export class GetStorePlans extends Query<StorePlansResult> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly query: GetStorePlansQuery,
  ) {
    super();
  }
}

const linkedEans = (items: readonly PricedItem[]) => [...new Set(items.flatMap((item) => item.products.map((product) => product.ean)))];

/** Prices what a cooking plan buys at its stores and finds the cheapest ways to shop. */
@QueryHandler(GetStorePlans)
export class GetStorePlansHandler implements IQueryHandler<GetStorePlans, StorePlansResult> {
  constructor(
    private readonly reader: CookingPlanReader,
    private readonly prices: ShoppingPrices,
  ) {}

  async execute({ userId, planId, query }: GetStorePlans): Promise<StorePlansResult> {
    const details = await this.reader.load(userId, planId);
    const items = itemsToBuy(details.items);
    const base = { plans: [], toBuyCount: items.length, unpriced: unpricedItems(items) };
    const eans = linkedEans(items);
    if (eans.length === 0) return { ...base, note: null };
    const lookup = await this.prices.lookUp(eans, details.chains);
    if (!lookup.isPriced) return { ...base, note: lookup.note };
    const { plans, unpriced } = planShopping(items, {
      prices: lookup.prices,
      chains: details.chains,
      maxStores: query.maxStores,
      visitCostCents: query.visitCostCents,
    });
    return { ...base, plans, unpriced, note: lookup.note };
  }
}
