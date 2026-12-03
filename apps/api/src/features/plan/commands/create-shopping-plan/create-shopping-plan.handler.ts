import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateShoppingPlanCommand } from '@mangia/contracts/plan';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import { defaultPlanName } from '../../domain/plan-name.js';
import { ShoppingPlansRepository } from '../../shopping-plans.repository.js';

export class CreateShoppingPlan extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateShoppingPlanCommand,
  ) {
    super();
  }
}

/** Starts a shopping plan for the picked dishes and portions, shopping at the cook's preferred chains. */
@CommandHandler(CreateShoppingPlan)
export class CreateShoppingPlanHandler implements ICommandHandler<CreateShoppingPlan, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly plans: ShoppingPlansRepository,
    private readonly chains: PreferredChainsRepository,
  ) {}

  async execute({ userId, input }: CreateShoppingPlan): Promise<CreatedId> {
    const [names, preferred] = await Promise.all([
      this.plans.ownedDishNames(
        userId,
        input.dishes.map((dish) => dish.dishId),
      ),
      this.chains.forUser(userId),
    ]);
    const name = input.name ?? defaultPlanName(input.dishes.map((dish) => names.get(dish.dishId) ?? ''));
    return this.db.transaction(async (tx) => {
      const id = await this.plans.insert(tx, { userId, name, chains: preferred.effective });
      await this.plans.insertDishes(tx, id, input.dishes);
      return { id };
    });
  }
}
