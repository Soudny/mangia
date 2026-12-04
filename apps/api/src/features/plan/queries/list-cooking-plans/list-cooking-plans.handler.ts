import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { CookingPlanListItem } from '@mangia/contracts/plan';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';

export class ListCookingPlans extends Query<CookingPlanListItem[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListCookingPlans)
export class ListCookingPlansHandler implements IQueryHandler<ListCookingPlans, CookingPlanListItem[]> {
  constructor(private readonly plans: CookingPlansRepository) {}

  async execute({ userId }: ListCookingPlans): Promise<CookingPlanListItem[]> {
    const rows = await this.plans.list(userId);
    const planned = await this.plans.dishes(rows.map((row) => row.id));
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      createdAt: row.createdAt.toISOString(),
      dishNames: planned.filter((dish) => dish.planId === row.id).map((dish) => dish.name),
    }));
  }
}
