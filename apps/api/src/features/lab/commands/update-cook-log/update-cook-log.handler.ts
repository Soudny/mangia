import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateCookLogCommand } from '@mangia/contracts/lab';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { LabRepository } from '../../lab.repository.js';

export class UpdateCookLog extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateCookLogCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateCookLog)
export class UpdateCookLogHandler implements ICommandHandler<UpdateCookLog, void> {
  constructor(private readonly lab: LabRepository) {}

  async execute({ userId, id, changes }: UpdateCookLog): Promise<void> {
    if (Object.keys(changes).length === 0) return;
    const wasUpdated = await this.lab.updateCookLog(userId, id, changes);
    if (!wasUpdated) throw new NotFoundError('Cook log');
  }
}
