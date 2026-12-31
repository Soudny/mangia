import type { IngredientCategory } from '@mangia/contracts/ingredients';
import type { PlanItem, StorePlan, UnpricedIngredient } from '@mangia/contracts/plan';

/** An item to buy and the products it can be bought as, the cook's preferred one first. */
export type PricedItem = {
  ingredientId: number;
  name: string;
  /** Where in the store it is found, if worked out. */
  category?: IngredientCategory | null;
  products: readonly { ean: string; label: string }[];
  /** Products to avoid in some of the plan's dishes that use the item, and in which. */
  avoid?: readonly { ean: string; dishNames: readonly string[] }[];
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
  plans: StorePlan[];
  unpriced: UnpricedIngredient[];
};

type PriceAt = (ean: string, chain: string) => number | undefined;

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

const compare = (a: StorePlan, b: StorePlan) =>
  a.uncovered.length - b.uncovered.length ||
  a.totalCents - b.totalCents ||
  a.chains.length - b.chains.length ||
  a.chains.join(',').localeCompare(b.chains.join(','));

const sumCents = (amounts: readonly { cents: number }[]) => amounts.reduce((sum, amount) => sum + amount.cents, 0);

function cheapestChain(ean: string, combo: readonly string[], priceAt: PriceAt): { chain: string; cents: number } | null {
  let best: { chain: string; cents: number } | null = null;
  for (const chain of combo) {
    const cents = priceAt(ean, chain);
    if (cents !== undefined && (!best || cents < best.cents)) best = { chain, cents };
  }
  return best;
}

const avoidedFor = (item: PricedItem, ean: string): readonly string[] =>
  item.avoid?.find((product) => product.ean === ean)?.dishNames ?? [];

/** Why an alternative is bought instead of the preferred product, if it is. */
function swapOf(item: PricedItem, bought: { label: string }): Pick<PlanItem, 'preferredLabel' | 'swapReason'> {
  const [preferred] = item.products;
  if (!preferred || bought === preferred) return { preferredLabel: null, swapReason: null };
  return { preferredLabel: preferred.label, swapReason: avoidedFor(item, preferred.ean).length > 0 ? 'avoided' : 'notSold' };
}

/**
 * Where to buy an item at these stores: its preferred product where it is cheapest among them, or, when none of
 * them has it, the first alternative one of them has, noting the preferred product it stands in for. Products the
 * cook said to avoid in the plan's dishes come last, bought only when nothing else is at hand, and say so.
 */
function buyAt(item: PricedItem, combo: readonly string[], priceAt: PriceAt): { chain: string; planItem: PlanItem } | null {
  const isAvoided = (product: { ean: string }) => avoidedFor(item, product.ean).length > 0;
  const ordered = [...item.products.filter((product) => !isAvoided(product)), ...item.products.filter(isAvoided)];
  for (const product of ordered) {
    const cheapest = cheapestChain(product.ean, combo, priceAt);
    if (!cheapest) continue;
    return {
      chain: cheapest.chain,
      planItem: {
        ingredientId: item.ingredientId,
        name: item.name,
        category: item.category ?? null,
        cents: cheapest.cents,
        productLabel: product.label,
        ...swapOf(item, product),
        avoidFor: [...avoidedFor(item, product.ean)],
      },
    };
  }
  return null;
}

function planCombination(combo: string[], linked: readonly PricedItem[], priceAt: PriceAt, visitCostCents: number): StorePlan | null {
  const byChain = new Map<string, PlanItem[]>(combo.map((chain) => [chain, []]));
  const uncovered: UnpricedIngredient[] = [];
  for (const item of linked) {
    const bought = buyAt(item, combo, priceAt);
    if (bought) {
      byChain.get(bought.chain)?.push(bought.planItem);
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

export const unpricedItems = (items: readonly PricedItem[]): UnpricedIngredient[] =>
  items.filter((item) => item.products.length === 0).map(({ ingredientId, name }) => ({ ingredientId, name }));

export function planShopping(items: readonly PricedItem[], options: PlanOptions): PlanResult {
  const unpriced = unpricedItems(items);
  const linked = items.filter((item) => item.products.length > 0);
  if (linked.length === 0) return { plans: [], unpriced };

  const priceAt: PriceAt = (ean, chain) => options.prices.get(ean)?.get(chain);
  const chains = options.chains.filter((chain) =>
    linked.some((item) => item.products.some((product) => priceAt(product.ean, chain) !== undefined)),
  );
  const maxStores = Math.max(1, Math.min(MOST_STORES, options.maxStores));

  const plans: StorePlan[] = [];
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
