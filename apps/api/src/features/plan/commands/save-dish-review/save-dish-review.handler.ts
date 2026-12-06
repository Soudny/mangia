import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { SaveDishReviewCommand } from '@mangia/contracts/lab';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { NotFoundError, ValidationError } from '../../../../shared/errors/app-error.js';
import { planGraph } from '../../cooking-plan.reader.js';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';
import { cookedVersionId, dishIngredientIds } from '../../domain/plan-reviews.js';
import { PlanReviewsRepository } from '../../plan-reviews.repository.js';

export class SaveDishReview extends Command<void> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly dishId: number,
    readonly input: SaveDishReviewCommand,
  ) {
    super();
  }
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Saves the cook's review of a dish they cooked in a plan, as the version it was planned with: how happy they were,
 * and the products they used for its ingredients and how each worked.
 */
@CommandHandler(SaveDishReview)
export class SaveDishReviewHandler implements ICommandHandler<SaveDishReview, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly plans: CookingPlansRepository,
    private readonly reviews: PlanReviewsRepository,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, planId, dishId, input }: SaveDishReview): Promise<void> {
    await this.plans.owned(userId, planId);
    const [planned, cookbook] = await Promise.all([this.plans.dishes([planId]), this.graphs.load(userId)]);
    const dish = planned.find((row) => row.dishId === dishId);
    if (!dish) throw new NotFoundError('Planned dish');
    const graph = planGraph(cookbook, planned);
    const versionId = cookedVersionId(graph, dishId);
    if (versionId === null) throw new ValidationError('needs_one_version', 'The dish has no version to review');
    const used = new Set(dishIngredientIds(graph, dish));
    if (input.products.some((product) => !used.has(product.ingredientId)))
      throw new ValidationError('unknown_reference', 'The dish does not use that ingredient');
    await this.db.transaction((tx) => this.reviews.save(tx, { userId, planId, versionId, cookedAt: today(), ...input }));
  }
}
