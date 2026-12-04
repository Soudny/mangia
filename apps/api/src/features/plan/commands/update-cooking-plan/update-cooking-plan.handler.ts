import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateCookingPlanCommand } from '@mangia/contracts/plan';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';

export class UpdateCookingPlan extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateCookingPlanCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateCookingPlan)
export class UpdateCookingPlanHandler implements ICommandHandler<UpdateCookingPlan, void> {
  constructor(private readonly plans: CookingPlansRepository) {}

  async execute({ userId, id, changes }: UpdateCookingPlan): Promise<void> {
    await this.plans.owned(userId, id);
    if (Object.keys(changes).length === 0) return;
    await this.plans.update(id, changes);
  }
}
