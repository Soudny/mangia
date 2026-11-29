import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, eq, inArray } from 'drizzle-orm';
import type { NamedRef, Ref } from '../../shared/cookbook.js';
import type {
  ChoiceMade,
  DishSuggestion,
  MenuSuggestion,
  PantryView,
  ResolveProblem,
  ShoppingNote,
  ShoppingPlanInput,
  ShoppingPlanResult,
  Suggestions,
} from '../../shared/plan.js';
import { CookbookGraphRepo } from '../cookbook/cookbook-graph.repo.js';
import { DB, type Db } from '../db/db.module.js';
import { ingredients, menuItems, menus } from '../db/schema.js';
import type { CookbookGraph } from '../domain/graph.js';
import { createResolver, isCookable, type ResolvedChoice } from '../domain/resolve.js';
import { planShopping } from '../domain/shopping.js';
import { suggestDishes, suggestMenu, unlockHints } from '../domain/suggest.js';
import { CijeneClient } from '../prices/cijene.client.js';
import { PreferredChainsRepo } from '../prices/preferred-chains.repo.js';
import { PantryRepo } from './pantry.repo.js';

const refName = (graph: CookbookGraph, ref: Ref) =>
  (ref.type === 'ingredient' ? graph.ingredients.get(ref.id)?.name : graph.dishes.get(ref.id)?.name) ?? '?';
const ingredientRef = (graph: CookbookGraph, id: number): NamedRef => ({ type: 'ingredient', id, name: refName(graph, { type: 'ingredient', id }) });
const sortByName = (refs: NamedRef[]) => refs.sort((a, b) => a.name.localeCompare(b.name));
const choiceView = (graph: CookbookGraph, c: ResolvedChoice): ChoiceMade => ({ ...c, ref: { ...c.ref, name: refName(graph, c.ref) } });

/** Dishes (not components) to consider, optionally only those on one of the user's menus. */
async function candidateDishes(db: Db, graph: CookbookGraph, userId: string, menuId?: number): Promise<number[]> {
  const all = [...graph.dishes.values()].filter((d) => d.kind === 'dish').map((d) => d.id);
  if (menuId === undefined) return all;
  const [menu] = await db.select({ id: menus.id }).from(menus).where(and(eq(menus.id, menuId), eq(menus.userId, userId)));
  if (!menu) throw new NotFoundException('Menu not found');
  const onMenu = new Set((await db.select({ dishId: menuItems.dishId }).from(menuItems).where(eq(menuItems.menuId, menuId))).map((r) => r.dishId));
  return all.filter((id) => onMenu.has(id));
}

export class GetPantryQuery extends Query<PantryView> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(GetPantryQuery)
export class GetPantryHandler implements IQueryHandler<GetPantryQuery, PantryView> {
  constructor(private readonly pantries: PantryRepo) {}

  async execute({ userId }: GetPantryQuery): Promise<PantryView> {
    const p = await this.pantries.load(userId);
    return { ingredientIds: [...p.ingredientIds], componentIds: [...p.componentIds] };
  }
}

export class GetSuggestionsQuery extends Query<Suggestions> {
  constructor(
    readonly userId: string,
    readonly menuId?: number,
  ) {
    super();
  }
}

@QueryHandler(GetSuggestionsQuery)
export class GetSuggestionsHandler implements IQueryHandler<GetSuggestionsQuery, Suggestions> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly graphs: CookbookGraphRepo,
    private readonly pantries: PantryRepo,
  ) {}

  async execute({ userId, menuId }: GetSuggestionsQuery): Promise<Suggestions> {
    const [graph, pantry] = await Promise.all([this.graphs.load(userId), this.pantries.load(userId)]);
    const dishIds = await candidateDishes(this.db, graph, userId, menuId);
    const ranked = suggestDishes(graph, pantry, dishIds);
    const dishes: DishSuggestion[] = ranked.map(({ id, name, resolution: r }) => ({
      id,
      name,
      cookable: isCookable(r),
      missing: sortByName([...r.missing].map((i) => ingredientRef(graph, i))),
      quality: r.quality,
      choices: r.choices.map((c) => choiceView(graph, c)),
      problem: r.problem,
    }));
    const hints = unlockHints(graph, pantry, dishIds).map((h) => ({
      ingredient: ingredientRef(graph, h.ingredientId),
      unlocks: h.unlocks.map((id) => ({ id, name: graph.dishes.get(id)!.name })).sort((a, b) => a.name.localeCompare(b.name)),
    }));
    return { dishes, hints };
  }
}

export class SuggestMenuQuery extends Query<MenuSuggestion> {
  constructor(
    readonly userId: string,
    readonly n: number,
    readonly menuId?: number,
  ) {
    super();
  }
}

@QueryHandler(SuggestMenuQuery)
export class SuggestMenuHandler implements IQueryHandler<SuggestMenuQuery, MenuSuggestion> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly graphs: CookbookGraphRepo,
    private readonly pantries: PantryRepo,
  ) {}

  async execute({ userId, n, menuId }: SuggestMenuQuery): Promise<MenuSuggestion> {
    const [graph, pantry] = await Promise.all([this.graphs.load(userId), this.pantries.load(userId)]);
    const dishIds = await candidateDishes(this.db, graph, userId, menuId);
    const { picks, toBuy } = suggestMenu(graph, pantry, dishIds, n);
    return {
      picks: picks.map((p) => ({
        id: p.dishId,
        name: graph.dishes.get(p.dishId)!.name,
        quality: p.quality,
        newToBuy: sortByName(p.newToBuy.map((i) => ingredientRef(graph, i))),
      })),
      toBuy: sortByName(toBuy.map((i) => ingredientRef(graph, i))),
    };
  }
}

/** Runs `fn` over `items` with at most `limit` in flight. */
async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]!);
    }
  });
  await Promise.all(workers);
  return results;
}

/** Cheapest way to shop for what the selected dishes are missing, priced live. */
export class GetShoppingPlanQuery extends Query<ShoppingPlanResult> {
  constructor(
    readonly userId: string,
    readonly input: ShoppingPlanInput,
  ) {
    super();
  }
}

@QueryHandler(GetShoppingPlanQuery)
export class GetShoppingPlanHandler implements IQueryHandler<GetShoppingPlanQuery, ShoppingPlanResult> {
  private readonly logger = new Logger('ShoppingPlan');

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly graphs: CookbookGraphRepo,
    private readonly pantries: PantryRepo,
    private readonly chains: PreferredChainsRepo,
    private readonly cijene: CijeneClient,
  ) {}

  async execute({ userId, input }: GetShoppingPlanQuery): Promise<ShoppingPlanResult> {
    const [graph, pantry, preferred] = await Promise.all([this.graphs.load(userId), this.pantries.load(userId), this.chains.forUser(userId)]);
    if (input.dishIds.some((id) => !graph.dishes.has(id))) throw new NotFoundException('Dish not found');

    // 1. Union of the selected dishes' missing ingredients.
    const { resolveDish } = createResolver(graph, pantry);
    const missing = new Set<number>();
    const problems: ResolveProblem[] = [];
    for (const id of input.dishIds) {
      const r = resolveDish(id);
      for (const i of r.missing) missing.add(i);
      if (r.problem) problems.push(r.problem);
    }
    const rows = missing.size
      ? await this.db
          .select({ id: ingredients.id, name: ingredients.name, ean: ingredients.productEan, label: ingredients.productLabel })
          .from(ingredients)
          .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, [...missing])))
      : [];
    rows.sort((a, b) => a.name.localeCompare(b.name));
    const toBuy = rows.map((r) => ({ type: 'ingredient' as const, id: r.id, name: r.name }));
    const items = rows.map((r) => ({ ingredientId: r.id, name: r.name, ean: r.ean, productLabel: r.label }));
    const base = { toBuy, chainsUsed: preferred.effective, usingAllChains: preferred.usingAll, problems };
    const unpricedOnly = items.filter((i) => !i.ean).map(({ ingredientId, name }) => ({ ingredientId, name }));

    const eans = [...new Set(items.map((i) => i.ean).filter((e): e is string => Boolean(e)))];
    if (eans.length === 0) return { ...base, plans: [], unpriced: unpricedOnly, note: null };
    if (!this.cijene.isConfigured) return { ...base, plans: [], unpriced: unpricedOnly, note: 'notConfigured' };

    // 2. Price each linked EAN live at the user's chains, at most 5 requests at a time.
    let failures = 0;
    const products = await mapLimit(eans, 5, async (ean) => {
      try {
        return await this.cijene.getProduct(ean, preferred.effective);
      } catch (err) {
        failures++;
        this.logger.warn(`Price lookup failed for ${ean}: ${err instanceof Error ? err.message : String(err)}`);
        return null;
      }
    });
    if (failures === eans.length) return { ...base, plans: [], unpriced: unpricedOnly, note: 'unavailable' };
    const prices = new Map<string, Map<string, number>>();
    products.forEach((p, i) => {
      if (p) prices.set(eans[i]!, new Map(p.chains.map((c) => [c.chain, c.minCents])));
    });

    // 3-7. Combinations of up to maxStores chains, visit cost, ranking, best single store.
    const note: ShoppingNote | null = failures > 0 ? 'somePricesMissing' : null;
    const { plans, unpriced } = planShopping(items, {
      prices,
      chains: preferred.effective,
      maxStores: input.maxStores,
      visitCostCents: input.visitCostCents,
    });
    return { ...base, plans, unpriced, note };
  }
}
