import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateMatchupCommand } from '@mangia/contracts/lab';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { assertCooksShareDish } from '../../domain/cook-log-rules.js';
import { LabRepository } from '../../lab.repository.js';

export class CreateMatchup extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateMatchupCommand,
  ) {
    super();
  }
}

const COOKS_PER_MATCHUP = 2;

@CommandHandler(CreateMatchup)
export class CreateMatchupHandler implements ICommandHandler<CreateMatchup, CreatedId> {
  constructor(private readonly lab: LabRepository) {}

  async execute({ userId, input }: CreateMatchup): Promise<CreatedId> {
    const cooks = await this.lab.findCookLogDishes(userId, [input.cookLogAId, input.cookLogBId]);
    const [first] = cooks;
    if (!first || cooks.length !== COOKS_PER_MATCHUP) throw new NotFoundError('Cook log');
    assertCooksShareDish(cooks.map((cook) => cook.dishId));
    const id = await this.lab.insertMatchup({ userId, dishId: first.dishId, ...input });
    return { id };
  }
}
