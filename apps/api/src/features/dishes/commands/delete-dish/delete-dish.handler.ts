import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DeletedDishesRepository } from '../../deleted-dishes.repository.js';
import { DishesRepository } from '../../dishes.repository.js';

export class DeleteDish extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    /** Why the cook deletes it, if they said. */
    readonly reason: string | null = null,
  ) {
    super();
  }
}

/** Deletes a dish, keeping its name, its link and why it went, so reading that link again reminds the cook. */
@CommandHandler(DeleteDish)
export class DeleteDishHandler implements ICommandHandler<DeleteDish, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly dishes: DishesRepository,
    private readonly deleted: DeletedDishesRepository,
  ) {}

  async execute({ userId, id, reason }: DeleteDish): Promise<void> {
    const dish = await this.ownership.dish(userId, id);
    await this.db.transaction(async (tx) => {
      await this.dishes.setMainVersion(tx, id, null);
      await this.dishes.delete(tx, id);
      await this.deleted.record(tx, { userId, name: dish.name, kind: dish.kind, reason, sourceUrl: dish.sourceUrl });
    });
  }
}
