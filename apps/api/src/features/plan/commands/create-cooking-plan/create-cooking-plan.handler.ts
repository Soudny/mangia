import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateCookingPlanCommand } from '@mangia/contracts/plan';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';
import { defaultPlanName } from '../../domain/plan-name.js';

export class CreateCookingPlan extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateCookingPlanCommand,
  ) {
    super();
  }
}

/** Starts a cooking plan for the picked dishes and portions, shopping at the cook's preferred chains. */
@CommandHandler(CreateCookingPlan)
export class CreateCookingPlanHandler implements ICommandHandler<CreateCookingPlan, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly plans: CookingPlansRepository,
    private readonly chains: PreferredChainsRepository,
  ) {}

  async execute({ userId, input }: CreateCookingPlan): Promise<CreatedId> {
    const [names, preferred] = await Promise.all([
      this.plans.ownedDishNames(
        userId,
        input.dishes.map((dish) => dish.dishId),
      ),
      this.chains.forUser(userId),
    ]);
    await this.plans.checkVersions(input.dishes);
    const name = input.name ?? defaultPlanName(input.dishes.map((dish) => names.get(dish.dishId) ?? ''));
    return this.db.transaction(async (tx) => {
      const id = await this.plans.insert(tx, { userId, name, chains: preferred.effective });
      await this.plans.insertDishes(tx, id, input.dishes);
      return { id };
    });
  }
}
