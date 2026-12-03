import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ShoppingPlanListItem } from '@mangia/contracts/plan';
import { ShoppingPlansRepository } from '../../shopping-plans.repository.js';

export class ListShoppingPlans extends Query<ShoppingPlanListItem[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListShoppingPlans)
export class ListShoppingPlansHandler implements IQueryHandler<ListShoppingPlans, ShoppingPlanListItem[]> {
  constructor(private readonly plans: ShoppingPlansRepository) {}

  async execute({ userId }: ListShoppingPlans): Promise<ShoppingPlanListItem[]> {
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
