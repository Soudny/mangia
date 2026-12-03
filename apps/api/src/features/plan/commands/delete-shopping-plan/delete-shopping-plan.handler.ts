import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { ShoppingPlansRepository } from '../../shopping-plans.repository.js';

export class DeleteShoppingPlan extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteShoppingPlan)
export class DeleteShoppingPlanHandler implements ICommandHandler<DeleteShoppingPlan, void> {
  constructor(private readonly plans: ShoppingPlansRepository) {}

  async execute({ userId, id }: DeleteShoppingPlan): Promise<void> {
    await this.plans.owned(userId, id);
    await this.plans.delete(id);
  }
}
