import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { PlanReviews } from '@mangia/contracts/lab';
import { ProductVerdictsRepository } from '../../../../shared/product-verdicts/product-verdicts.repository.js';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';
import { toPlanReviews } from '../../domain/plan-reviews.js';
import { PlanCookbookReader } from '../../plan-cookbook.reader.js';
import { PlanReviewsRepository } from '../../plan-reviews.repository.js';

export class GetPlanReviews extends Query<PlanReviews> {
  constructor(
    readonly userId: string,
    readonly planId: number,
  ) {
    super();
  }
}

/** Each dish of a plan to review, with what the cook said of it in the plan and before. */
@QueryHandler(GetPlanReviews)
export class GetPlanReviewsHandler implements IQueryHandler<GetPlanReviews, PlanReviews> {
  constructor(
    private readonly plans: CookingPlansRepository,
    private readonly reviews: PlanReviewsRepository,
    private readonly cookbooks: PlanCookbookReader,
    private readonly verdicts: ProductVerdictsRepository,
  ) {}

  async execute({ userId, planId }: GetPlanReviews): Promise<PlanReviews> {
    await this.plans.owned(userId, planId);
    const [{ planned, graph }, reviews] = await Promise.all([this.cookbooks.load(userId, planId), this.reviews.ofPlan(planId)]);
    const earlier = await this.verdicts.forDishes(
      userId,
      planned.map((dish) => dish.dishId),
      planId,
    );
    return { dishes: toPlanReviews(graph, planned, reviews, earlier) };
  }
}
