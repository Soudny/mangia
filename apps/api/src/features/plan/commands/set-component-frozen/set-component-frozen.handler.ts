import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { CookingPlansRepository } from '../../cooking-plans.repository.js';
import { PlanFrozenRepository } from '../../plan-frozen.repository.js';

export class SetComponentFrozen extends Command<void> {
  constructor(
    readonly userId: string,
    readonly planId: number,
    readonly componentId: number,
    readonly isFrozen: boolean,
  ) {
    super();
  }
}

/** Says the cook has a component premade in the freezer, so the plan skips it, or that it is to be made after all. */
@CommandHandler(SetComponentFrozen)
export class SetComponentFrozenHandler implements ICommandHandler<SetComponentFrozen, void> {
  constructor(
    private readonly plans: CookingPlansRepository,
    private readonly ownership: CookbookOwnership,
    private readonly frozen: PlanFrozenRepository,
  ) {}

  async execute({ userId, planId, componentId, isFrozen }: SetComponentFrozen): Promise<void> {
    await Promise.all([this.plans.owned(userId, planId), this.ownership.refs(userId, [{ type: 'component', id: componentId }])]);
    await this.frozen.set(planId, componentId, isFrozen);
  }
}
