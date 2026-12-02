import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { LabRepository } from '../../lab.repository.js';

export class DeleteCookLog extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteCookLog)
export class DeleteCookLogHandler implements ICommandHandler<DeleteCookLog, void> {
  constructor(private readonly lab: LabRepository) {}

  async execute({ userId, id }: DeleteCookLog): Promise<void> {
    const wasDeleted = await this.lab.deleteCookLog(userId, id);
    if (!wasDeleted) throw new NotFoundError('Cook log');
  }
}
