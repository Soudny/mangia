import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';

export class DeleteCookingPlan extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteCookingPlan)
export class DeleteCookingPlanHandler implements ICommandHandler<DeleteCookingPlan, void> {
  constructor(private readonly plans: CookingPlansRepository) {}

  async execute({ userId, id }: DeleteCookingPlan): Promise<void> {
    await this.plans.owned(userId, id);
    await this.plans.delete(id);
  }
}
