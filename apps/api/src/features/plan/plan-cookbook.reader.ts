import { Injectable } from '@nestjs/common';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../shared/cookbook-graph/graph.js';
import { CookingPlansRepository, type PlanDishRow } from './cooking-plans.repository.js';
import { planGraph } from './domain/plan-graph.js';
import { PlanFrozenRepository } from './plan-frozen.repository.js';

/** Reads a plan's dishes with the cookbook as the plan cooks from it. */
@Injectable()
export class PlanCookbookReader {
  constructor(
    private readonly plans: CookingPlansRepository,
    private readonly graphs: CookbookGraphRepository,
    private readonly frozen: PlanFrozenRepository,
  ) {}

  async load(userId: string, planId: number): Promise<{ planned: PlanDishRow[]; graph: CookbookGraph }> {
    const [planned, cookbook, frozen] = await Promise.all([this.plans.dishes([planId]), this.graphs.load(userId), this.frozen.of(planId)]);
    return { planned, graph: planGraph(cookbook, planned, frozen) };
  }
}
