import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { LabRepository } from '../../lab.repository.js';

export class DeleteMatchup extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteMatchup)
export class DeleteMatchupHandler implements ICommandHandler<DeleteMatchup, void> {
  constructor(private readonly lab: LabRepository) {}

  async execute({ userId, id }: DeleteMatchup): Promise<void> {
    const wasDeleted = await this.lab.deleteMatchup(userId, id);
    if (!wasDeleted) throw new NotFoundError('Matchup');
  }
}
