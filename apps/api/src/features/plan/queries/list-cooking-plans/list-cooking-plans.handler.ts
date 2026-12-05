import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { CookingPlanListItem } from '@mangia/contracts/plan';
import { CookingPlanReader } from '../../cooking-plan.reader.js';
import { toPlanSummary } from '../../domain/plan-summary.js';

/** The cook's cooking plans, archived ones included, newest first. */
export class ListCookingPlans extends Query<CookingPlanListItem[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListCookingPlans)
export class ListCookingPlansHandler implements IQueryHandler<ListCookingPlans, CookingPlanListItem[]> {
  constructor(private readonly reader: CookingPlanReader) {}

  async execute({ userId }: ListCookingPlans): Promise<CookingPlanListItem[]> {
    const plans = await this.reader.loadAll(userId);
    return plans.map(toPlanSummary);
  }
}
