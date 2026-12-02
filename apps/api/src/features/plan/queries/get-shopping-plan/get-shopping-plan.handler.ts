import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, eq, inArray } from 'drizzle-orm';
import type { GetShoppingPlanQuery, ShoppingPlanResult } from '@mangia/contracts/plan';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { ingredients } from '../../../../shared/db/schema.js';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import { missingIngredients } from '../../domain/missing-ingredients.js';
import { planShopping, unpricedItems, type ShoppingItem } from '../../domain/shopping.js';
import { PlanningInputsReader } from '../../planning-inputs.js';
import { ShoppingPrices } from '../../shopping-prices.js';

export class GetShoppingPlan extends Query<ShoppingPlanResult> {
  constructor(
    readonly userId: string,
    readonly query: GetShoppingPlanQuery,
  ) {
    super();
  }
}

const linkedEans = (items: readonly ShoppingItem[]) => [...new Set(items.flatMap((item) => (item.ean ? [item.ean] : [])))];

@QueryHandler(GetShoppingPlan)
export class GetShoppingPlanHandler implements IQueryHandler<GetShoppingPlan, ShoppingPlanResult> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly inputs: PlanningInputsReader,
    private readonly chains: PreferredChainsRepository,
    private readonly prices: ShoppingPrices,
  ) {}

  async execute({ userId, query }: GetShoppingPlan): Promise<ShoppingPlanResult> {
    const [{ graph, pantry }, preferred] = await Promise.all([this.inputs.load(userId), this.chains.forUser(userId)]);
    if (query.dishIds.some((id) => !graph.dishes.has(id))) throw new NotFoundError('Dish');

    const { missing, problems } = missingIngredients(graph, pantry, query.dishIds);
    const items = await this.shoppingItems(userId, missing);
    const base = {
      toBuy: items.map((item) => ({ type: 'ingredient' as const, id: item.ingredientId, name: item.name })),
      chainsUsed: preferred.effective,
      isUsingAllChains: preferred.isUsingAll,
      problems,
      plans: [],
      unpriced: unpricedItems(items),
    };

    const eans = linkedEans(items);
    if (eans.length === 0) return { ...base, note: null };
    const lookup = await this.prices.lookUp(eans, preferred.effective);
    if (!lookup.isPriced) return { ...base, note: lookup.note };

    const { plans, unpriced } = planShopping(items, {
      prices: lookup.prices,
      chains: preferred.effective,
      maxStores: query.maxStores,
      visitCostCents: query.visitCostCents,
    });
    return { ...base, plans, unpriced, note: lookup.note };
  }

  private async shoppingItems(userId: string, missing: ReadonlySet<number>): Promise<ShoppingItem[]> {
    if (missing.size === 0) return [];
    const rows = await this.db
      .select({ ingredientId: ingredients.id, name: ingredients.name, ean: ingredients.productEan, productLabel: ingredients.productLabel })
      .from(ingredients)
      .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, [...missing])));
    return rows.sort((a, b) => a.name.localeCompare(b.name));
  }
}
