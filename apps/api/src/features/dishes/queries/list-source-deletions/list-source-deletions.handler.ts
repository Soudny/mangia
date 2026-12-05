import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { DeletedDish } from '@mangia/contracts/dishes';
import { DeletedDishesRepository } from '../../deleted-dishes.repository.js';

/** The dishes the cook read from a link and later deleted, so they can be reminded before reading it again. */
export class ListSourceDeletions extends Query<DeletedDish[]> {
  constructor(
    readonly userId: string,
    readonly url: string,
  ) {
    super();
  }
}

@QueryHandler(ListSourceDeletions)
export class ListSourceDeletionsHandler implements IQueryHandler<ListSourceDeletions, DeletedDish[]> {
  constructor(private readonly deleted: DeletedDishesRepository) {}

  execute({ userId, url }: ListSourceDeletions): Promise<DeletedDish[]> {
    return this.deleted.fromSource(userId, url);
  }
}
