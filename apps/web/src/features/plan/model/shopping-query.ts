import { parseCents } from '@mangia/contracts/money';
import { DEFAULT_VISIT_COST_CENTS, type GetShoppingPlanQuery } from '@mangia/contracts/plan';

export function toShoppingQuery(dishIds: readonly number[], maxStores: number, visitCost: string): GetShoppingPlanQuery {
  return { dishIds: [...dishIds], maxStores, visitCostCents: parseCents(visitCost) ?? DEFAULT_VISIT_COST_CENTS };
}
