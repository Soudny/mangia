import { Injectable } from '@nestjs/common';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import { aheadComponents, dishLead } from '../../shared/cookbook-graph/lead-time.js';
import { CookingPlansRepository } from './cooking-plans.repository.js';
import { cookingTimeline } from './domain/cooking-timeline.js';
import { choiceView } from './domain/plan-views.js';
import { mainVersionOf } from './domain/resolve.js';
import { toShoppingList } from './domain/shopping-list.js';
import { shoppingNeeds } from './domain/shopping-needs.js';

/** Reads a cooking plan with what its dishes need, worked out from the cookbook as it is now. */
@Injectable()
export class CookingPlanReader {
  constructor(
    private readonly plans: CookingPlansRepository,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async load(userId: string, id: number): Promise<CookingPlanDetails> {
    const plan = await this.plans.owned(userId, id);
    const [planned, atHome, doneKeys, graph] = await Promise.all([
      this.plans.dishes([id]),
      this.plans.atHome(id),
      this.plans.doneTaskKeys(id),
      this.graphs.load(userId),
    ]);
    const { needs, choices, problems } = shoppingNeeds(graph, planned);
    const items = toShoppingList(graph, needs, atHome);
    const toBuy = items.filter((item) => !item.hasAtHome);
    const shopByMinutes = toBuy.length > 0 ? Math.max(...toBuy.map((item) => item.neededAheadMinutes)) : null;
    return {
      id: plan.id,
      name: plan.name,
      createdAt: plan.createdAt.toISOString(),
      chains: plan.chains,
      dishes: planned.map(({ dishId, name, portions }) => {
        const dish = graph.dishes.get(dishId);
        const version = mainVersionOf(graph, dish);
        return {
          id: dishId,
          name,
          course: dish?.course ?? null,
          portions,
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
}
