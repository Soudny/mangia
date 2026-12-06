import { Injectable } from '@nestjs/common';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import { withChosenVersions, type CookbookGraph } from '../../shared/cookbook-graph/graph.js';
import { aheadComponents, dishLead } from '../../shared/cookbook-graph/lead-time.js';
import { dishVerdicts, type DishVerdicts } from '../../shared/product-verdicts/latest-verdicts.js';
import { ProductVerdictsRepository } from '../../shared/product-verdicts/product-verdicts.repository.js';
import { CookingPlansRepository, type CookingPlanRow, type PlanDishRow } from './cooking-plans.repository.js';
import { cookingTimeline } from './domain/cooking-timeline.js';
import { choiceView } from './domain/plan-views.js';
import { mainVersionOf } from './domain/resolve.js';
import { toShoppingList } from './domain/shopping-list.js';
import { shoppingNeeds } from './domain/shopping-needs.js';

/** What a plan is read from: its row, its dishes, and what the cook ticked. */
type PlanState = { plan: CookingPlanRow; planned: PlanDishRow[]; atHome: Map<number, boolean>; doneKeys: Set<string> };

/** Reads cooking plans with what their dishes need, worked out from the cookbook as it is now. */
@Injectable()
export class CookingPlanReader {
  constructor(
    private readonly plans: CookingPlansRepository,
    private readonly graphs: CookbookGraphRepository,
    private readonly verdicts: ProductVerdictsRepository,
  ) {}

  /** What the cook's reviews say of products in these dishes. */
  private async verdictsOf(userId: string, planned: readonly PlanDishRow[]): Promise<DishVerdicts> {
    return dishVerdicts(await this.verdicts.forDishes(userId, [...new Set(planned.map((dish) => dish.dishId))]));
  }

  async load(userId: string, id: number): Promise<CookingPlanDetails> {
    const plan = await this.plans.owned(userId, id);
    const [planned, atHome, doneKeys, graph] = await Promise.all([
      this.plans.dishes([id]),
      this.plans.atHome(id),
      this.plans.doneTaskKeys(id),
      this.graphs.load(userId),
    ]);
    return toDetails(graph, { plan, planned, atHome, doneKeys }, await this.verdictsOf(userId, planned));
  }

  /** Every plan of the cook, newest first, read against the cookbook loaded once. */
  async loadAll(userId: string): Promise<CookingPlanDetails[]> {
    const rows = await this.plans.list(userId);
    const ids = rows.map((row) => row.id);
    const [planned, atHome, doneKeys, graph] = await Promise.all([
      this.plans.dishes(ids),
      this.plans.atHomeOf(ids),
      this.plans.doneTaskKeysOf(ids),
      this.graphs.load(userId),
    ]);
    const verdicts = await this.verdictsOf(userId, planned);
    return rows.map((plan) =>
      toDetails(
        graph,
        {
          plan,
          planned: planned.filter((dish) => dish.planId === plan.id),
          atHome: atHome.get(plan.id) ?? new Map<number, boolean>(),
          doneKeys: doneKeys.get(plan.id) ?? new Set<string>(),
        },
        verdicts,
      ),
    );
  }
}

/** The cookbook with each planned dish cooked as the version picked for it. */
export const planGraph = (graph: CookbookGraph, planned: readonly PlanDishRow[]): CookbookGraph =>
  withChosenVersions(graph, new Map(planned.flatMap((dish) => (dish.versionId === null ? [] : [[dish.dishId, dish.versionId] as const]))));

function toDetails(cookbook: CookbookGraph, state: PlanState, verdicts: DishVerdicts): CookingPlanDetails {
  const { plan, planned, atHome, doneKeys } = state;
  const graph = planGraph(cookbook, planned);
  const { needs, choices, problems } = shoppingNeeds(graph, planned);
  const items = toShoppingList(graph, needs, atHome, verdicts);
  const toBuy = items.filter((item) => !item.hasAtHome);
  const shopByMinutes = toBuy.length > 0 ? Math.max(...toBuy.map((item) => item.neededAheadMinutes)) : null;
  return {
    id: plan.id,
    name: plan.name,
    createdAt: plan.createdAt.toISOString(),
    isArchived: plan.archivedAt !== null,
    chains: plan.chains,
    dishes: planned.map(({ dishId, name, portions }) => {
      const dish = graph.dishes.get(dishId);
      const version = mainVersionOf(graph, dish);
      return {
        id: dishId,
        name,
        course: dish?.course ?? null,
        portions,
        versionId: version?.id ?? null,
        versionName: version?.name ?? null,
        servings: version?.servings ?? null,
        leadMinutes: dishLead(graph, dishId),
        aheadComponents: version ? aheadComponents(graph, version) : [],
      };
    }),
    items,
    timeline: cookingTimeline(
      graph,
      planned.map((dish) => dish.dishId),
      { shopByMinutes, doneKeys },
    ),
    choices: choices.map((choice) => choiceView(graph, choice)),
    problems,
  };
}
