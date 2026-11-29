/**
 * Cheapest way to shop for a list of ingredients across store chains.
 * Pure: prices are passed in (fetched live elsewhere), nothing is stored.
 */

export interface ShoppingItem {
  ingredientId: number;
  name: string;
  /** Linked store product; items without one are "unpriced". */
  ean: string | null;
  productLabel?: string | null;
}

export interface PlannedItem {
  ingredientId: number;
  name: string;
  cents: number;
  productLabel: string | null;
}

export interface Plan {
  chains: string[];
  stores: { chain: string; items: PlannedItem[]; subtotalCents: number }[];
  uncovered: { ingredientId: number; name: string }[];
  itemsCents: number;
  visitCents: number;
  totalCents: number;
  singleStore: boolean;
}

export interface PlanOptions {
  /** ean -> chain -> price in cents (at the user's chains). */
  prices: ReadonlyMap<string, ReadonlyMap<string, number>>;
  /** The chains the user shops at, in preference order. */
  chains: readonly string[];
  maxStores: number;
  /** Cost of each store beyond the first: an extra stop is only worth it if it saves at least this much. */
  visitCostCents: number;
  top?: number;
}

export interface PlanResult {
  plans: Plan[];
  unpriced: { ingredientId: number; name: string }[];
}

function* combinations<T>(items: readonly T[], size: number, start = 0, prefix: T[] = []): Generator<T[]> {
  if (prefix.length === size) {
    yield prefix;
    return;
  }
  for (let i = start; i <= items.length - (size - prefix.length); i++) {
    yield* combinations(items, size, i + 1, [...prefix, items[i]!]);
  }
}

const compare = (a: Plan, b: Plan) =>
  a.uncovered.length - b.uncovered.length || a.totalCents - b.totalCents || a.chains.length - b.chains.length || a.chains.join().localeCompare(b.chains.join());

export function planShopping(items: readonly ShoppingItem[], options: PlanOptions): PlanResult {
  const unpriced = items.filter((i) => !i.ean).map(({ ingredientId, name }) => ({ ingredientId, name }));
  const linked = items.filter((i): i is ShoppingItem & { ean: string } => Boolean(i.ean));
  if (linked.length === 0) return { plans: [], unpriced };

  const priceAt = (item: { ean: string }, chain: string) => options.prices.get(item.ean)?.get(chain);
  // Only chains that price at least one item can be useful.
  const chains = options.chains.filter((c) => linked.some((i) => priceAt(i, c) !== undefined));
  const maxStores = Math.max(1, Math.min(3, options.maxStores));

  const plans: Plan[] = [];
  for (let size = 1; size <= Math.min(maxStores, chains.length); size++) {
    for (const combo of combinations(chains, size)) {
      const byChain = new Map<string, PlannedItem[]>(combo.map((c) => [c, []]));
      const uncovered: Plan['uncovered'] = [];
      for (const item of linked) {
        let bestChain: string | null = null;
        let bestCents = Infinity;
        for (const chain of combo) {
          const cents = priceAt(item, chain);
          if (cents !== undefined && cents < bestCents) {
            bestChain = chain;
            bestCents = cents;
          }
        }
        if (bestChain === null) uncovered.push({ ingredientId: item.ingredientId, name: item.name });
        else byChain.get(bestChain)!.push({ ingredientId: item.ingredientId, name: item.name, cents: bestCents, productLabel: item.productLabel ?? null });
      }
      // A combination with an unused chain is just a smaller combination plus a pointless stop.
      if ([...byChain.values()].some((list) => list.length === 0)) continue;
      const stores = combo.map((chain) => {
        const list = byChain.get(chain)!;
        return { chain, items: list, subtotalCents: list.reduce((s, i) => s + i.cents, 0) };
      });
      const itemsCents = stores.reduce((s, st) => s + st.subtotalCents, 0);
      const visitCents = options.visitCostCents * (combo.length - 1);
      plans.push({ chains: combo, stores, uncovered, itemsCents, visitCents, totalCents: itemsCents + visitCents, singleStore: false });
    }
  }

  plans.sort(compare);
  const top = plans.slice(0, options.top ?? 3);
  const bestSingle = plans.find((p) => p.chains.length === 1);
  if (bestSingle && !top.includes(bestSingle)) top.push({ ...bestSingle, singleStore: true });
  return { plans: top, unpriced };
}
