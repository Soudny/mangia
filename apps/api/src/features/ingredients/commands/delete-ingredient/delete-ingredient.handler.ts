import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class DeleteIngredient extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteIngredient)
export class DeleteIngredientHandler implements ICommandHandler<DeleteIngredient, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
  ) {}

  async execute({ userId, id }: DeleteIngredient): Promise<void> {
    await this.ownership.ingredient(userId, id);
    await this.db.transaction(async (tx) => {
      await this.ingredients.delete(tx, id);
      await this.ingredients.removeFromPantry(tx, userId, id);
    });
  }
}
