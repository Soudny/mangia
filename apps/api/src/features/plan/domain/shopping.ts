import type { PlanItem, ShoppingPlan, UnpricedIngredient } from '@mangia/contracts/plan';

export type ShoppingItem = {
  ingredientId: number;
  name: string;
  ean: string | null;
  productLabel?: string | null;
};

export type PriceTable = ReadonlyMap<string, ReadonlyMap<string, number>>;

export type PlanOptions = {
  prices: PriceTable;
  chains: readonly string[];
  maxStores: number;
  visitCostCents: number;
  top?: number;
};

export type PlanResult = {
  plans: ShoppingPlan[];
  unpriced: UnpricedIngredient[];
};

type LinkedItem = ShoppingItem & { ean: string };
type PriceAt = (item: LinkedItem, chain: string) => number | undefined;

const DEFAULT_TOP = 3;
const MOST_STORES = 3;

function* combinations<T>(items: readonly T[], size: number, start = 0, prefix: T[] = []): Generator<T[]> {
  if (prefix.length === size) {
    yield prefix;
    return;
  }
  for (const [index, item] of items.entries()) {
    if (index >= start && index <= items.length - (size - prefix.length)) yield* combinations(items, size, index + 1, [...prefix, item]);
  }
}

const compare = (a: ShoppingPlan, b: ShoppingPlan) =>
  a.uncovered.length - b.uncovered.length ||
  a.totalCents - b.totalCents ||
  a.chains.length - b.chains.length ||
  a.chains.join(',').localeCompare(b.chains.join(','));

const sumCents = (amounts: readonly { cents: number }[]) => amounts.reduce((sum, amount) => sum + amount.cents, 0);

function cheapestChain(item: LinkedItem, combo: readonly string[], priceAt: PriceAt): { chain: string; cents: number } | null {
  let best: { chain: string; cents: number } | null = null;
  for (const chain of combo) {
    const cents = priceAt(item, chain);
    if (cents !== undefined && (!best || cents < best.cents)) best = { chain, cents };
  }
  return best;
}

function planCombination(combo: string[], linked: readonly LinkedItem[], priceAt: PriceAt, visitCostCents: number): ShoppingPlan | null {
  const byChain = new Map<string, PlanItem[]>(combo.map((chain) => [chain, []]));
  const uncovered: UnpricedIngredient[] = [];
  for (const item of linked) {
    const cheapest = cheapestChain(item, combo, priceAt);
    if (cheapest) {
      byChain
        .get(cheapest.chain)
        ?.push({ ingredientId: item.ingredientId, name: item.name, cents: cheapest.cents, productLabel: item.productLabel ?? null });
    } else {
      uncovered.push({ ingredientId: item.ingredientId, name: item.name });
    }
  }
  if ([...byChain.values()].some((items) => items.length === 0)) return null;
  const stores = combo.map((chain) => {
    const items = byChain.get(chain) ?? [];
    return { chain, items, subtotalCents: sumCents(items) };
  });
  const itemsCents = stores.reduce((sum, store) => sum + store.subtotalCents, 0);
  const visitCents = visitCostCents * (combo.length - 1);
  return { chains: combo, stores, uncovered, itemsCents, visitCents, totalCents: itemsCents + visitCents, isSingleStore: false };
}

export const unpricedItems = (items: readonly ShoppingItem[]): UnpricedIngredient[] =>
  items.filter((item) => !item.ean).map(({ ingredientId, name }) => ({ ingredientId, name }));

export function planShopping(items: readonly ShoppingItem[], options: PlanOptions): PlanResult {
  const unpriced = unpricedItems(items);
  const linked = items.filter((item): item is LinkedItem => Boolean(item.ean));
  if (linked.length === 0) return { plans: [], unpriced };

  const priceAt: PriceAt = (item, chain) => options.prices.get(item.ean)?.get(chain);
  const chains = options.chains.filter((chain) => linked.some((item) => priceAt(item, chain) !== undefined));
  const maxStores = Math.max(1, Math.min(MOST_STORES, options.maxStores));

  const plans: ShoppingPlan[] = [];
  for (let size = 1; size <= Math.min(maxStores, chains.length); size++) {
    for (const combo of combinations(chains, size)) {
      const plan = planCombination(combo, linked, priceAt, options.visitCostCents);
      if (plan) plans.push(plan);
    }
  }

  plans.sort(compare);
  const top = plans.slice(0, options.top ?? DEFAULT_TOP);
  const bestSingle = plans.find((plan) => plan.chains.length === 1);
  if (bestSingle && !top.includes(bestSingle)) top.push({ ...bestSingle, isSingleStore: true });
  return { plans: top, unpriced };
}
