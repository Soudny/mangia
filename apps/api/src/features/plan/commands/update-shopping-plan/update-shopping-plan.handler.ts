import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateShoppingPlanCommand } from '@mangia/contracts/plan';
import { ShoppingPlansRepository } from '../../shopping-plans.repository.js';

export class UpdateShoppingPlan extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateShoppingPlanCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateShoppingPlan)
export class UpdateShoppingPlanHandler implements ICommandHandler<UpdateShoppingPlan, void> {
  constructor(private readonly plans: ShoppingPlansRepository) {}

  async execute({ userId, id, changes }: UpdateShoppingPlan): Promise<void> {
    await this.plans.owned(userId, id);
    if (Object.keys(changes).length === 0) return;
    await this.plans.update(id, changes);
  }
}
