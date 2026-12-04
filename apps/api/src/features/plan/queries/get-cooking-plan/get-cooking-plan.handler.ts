import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { CookingPlanReader } from '../../cooking-plan.reader.js';

export class GetCookingPlan extends Query<CookingPlanDetails> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@QueryHandler(GetCookingPlan)
export class GetCookingPlanHandler implements IQueryHandler<GetCookingPlan, CookingPlanDetails> {
  constructor(private readonly reader: CookingPlanReader) {}

  execute({ userId, id }: GetCookingPlan): Promise<CookingPlanDetails> {
    return this.reader.load(userId, id);
  }
}
