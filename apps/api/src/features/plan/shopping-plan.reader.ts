import { Injectable } from '@nestjs/common';
import type { ShoppingPlanDetails } from '@mangia/contracts/plan';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import { aheadComponents, dishLead } from '../../shared/cookbook-graph/lead-time.js';
import { choiceView } from './domain/plan-views.js';
import { mainVersionOf } from './domain/resolve.js';
import { toShoppingList } from './domain/shopping-list.js';
import { shoppingNeeds } from './domain/shopping-needs.js';
import { ShoppingPlansRepository } from './shopping-plans.repository.js';

/** Reads a shopping plan with what its dishes need, worked out from the cookbook as it is now. */
@Injectable()
export class ShoppingPlanReader {
  constructor(
    private readonly plans: ShoppingPlansRepository,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async load(userId: string, id: number): Promise<ShoppingPlanDetails> {
    const plan = await this.plans.owned(userId, id);
    const [planned, atHome, graph] = await Promise.all([this.plans.dishes([id]), this.plans.atHome(id), this.graphs.load(userId)]);
    const { needs, choices, problems } = shoppingNeeds(graph, planned);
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
      items: toShoppingList(graph, needs, atHome),
      choices: choices.map((choice) => choiceView(graph, choice)),
      problems,
    };
  }
}
