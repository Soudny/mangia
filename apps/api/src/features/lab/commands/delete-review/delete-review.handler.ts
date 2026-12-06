import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { LabRepository } from '../../lab.repository.js';

export class DeleteReview extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

/** Forgets a review of a dish, with the products it said worked or not. */
@CommandHandler(DeleteReview)
export class DeleteReviewHandler implements ICommandHandler<DeleteReview, void> {
  constructor(private readonly lab: LabRepository) {}

  async execute({ userId, id }: DeleteReview): Promise<void> {
    const wasDeleted = await this.lab.deleteReview(userId, id);
    if (!wasDeleted) throw new NotFoundError('Review');
  }
}
