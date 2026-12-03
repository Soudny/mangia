import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { ShoppingPlansRepository } from '../../shopping-plans.repository.js';

export class SetItemAtHome extends Command<void> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly ingredientId: number,
    readonly hasAtHome: boolean,
  ) {
    super();
  }
}

/** Marks one item of a plan as at home (not bought) or to buy. */
@CommandHandler(SetItemAtHome)
export class SetItemAtHomeHandler implements ICommandHandler<SetItemAtHome, void> {
  constructor(
    private readonly plans: ShoppingPlansRepository,
    private readonly ownership: CookbookOwnership,
  ) {}

  async execute({ userId, planId, ingredientId, hasAtHome }: SetItemAtHome): Promise<void> {
    await Promise.all([this.plans.owned(userId, planId), this.ownership.ingredient(userId, ingredientId)]);
    await this.plans.setAtHome(planId, ingredientId, hasAtHome);
  }
}
