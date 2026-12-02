import type { ShoppingPlan, ShoppingPlanResult } from '@mangia/contracts/plan';

export type ShoppingResultView = {
  isPriced: boolean;
  shouldListToBuy: boolean;
  hasNoPlans: boolean;
};

export function shoppingResultView(result: ShoppingPlanResult): ShoppingResultView {
  const isPriced = result.note !== 'notConfigured' && result.note !== 'unavailable';
  return {
    isPriced,
    shouldListToBuy: !isPriced || result.plans.length === 0,
    hasNoPlans: result.plans.length === 0 && result.note === null && result.unpriced.length < result.toBuy.length,
  };
}

export function isCheapestPlan(plan: ShoppingPlan, plans: readonly ShoppingPlan[]): boolean {
  const cheapest = Math.min(...plans.map((other) => other.totalCents));
  return plan.totalCents === cheapest && plan.uncovered.length === plans[0]?.uncovered.length;
}

export const planKey = (plan: ShoppingPlan): string => `${plan.chains.join('+')}${plan.isSingleStore ? '-single' : ''}`;

export const joinNames = (items: readonly { name: string }[]): string => items.map((item) => item.name).join(', ');
