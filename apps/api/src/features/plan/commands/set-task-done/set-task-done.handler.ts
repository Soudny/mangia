import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';

export class SetTaskDone extends Command<void> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly taskKey: string,
    readonly isDone: boolean,
  ) {
    super();
  }
}

/** Ticks a task of a plan's timeline off, or back to do. */
@CommandHandler(SetTaskDone)
export class SetTaskDoneHandler implements ICommandHandler<SetTaskDone, void> {
  constructor(private readonly plans: CookingPlansRepository) {}

  async execute({ userId, planId, taskKey, isDone }: SetTaskDone): Promise<void> {
    await this.plans.owned(userId, planId);
    await this.plans.setTaskDone(planId, taskKey, isDone);
  }
}
