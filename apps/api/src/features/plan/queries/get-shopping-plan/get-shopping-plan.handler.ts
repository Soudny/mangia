import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ShoppingPlanDetails } from '@mangia/contracts/plan';
import { ShoppingPlanReader } from '../../shopping-plan.reader.js';

export class GetShoppingPlan extends Query<ShoppingPlanDetails> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@QueryHandler(GetShoppingPlan)
export class GetShoppingPlanHandler implements IQueryHandler<GetShoppingPlan, ShoppingPlanDetails> {
  constructor(private readonly reader: ShoppingPlanReader) {}

  execute({ userId, id }: GetShoppingPlan): Promise<ShoppingPlanDetails> {
    return this.reader.load(userId, id);
  }
}
