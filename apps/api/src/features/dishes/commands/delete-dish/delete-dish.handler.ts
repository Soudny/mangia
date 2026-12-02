import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishesRepository } from '../../dishes.repository.js';

export class DeleteDish extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteDish)
export class DeleteDishHandler implements ICommandHandler<DeleteDish, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly dishes: DishesRepository,
  ) {}

  async execute({ userId, id }: DeleteDish): Promise<void> {
    await this.ownership.dish(userId, id);
    await this.db.transaction(async (tx) => {
      await this.dishes.setMainVersion(tx, id, null);
      await this.dishes.delete(tx, id);
      await this.dishes.removeFromPantry(tx, userId, id);
    });
  }
}
