import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class UpdateIngredient extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateIngredientCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateIngredient)
export class UpdateIngredientHandler implements ICommandHandler<UpdateIngredient, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
  ) {}

  async execute({ userId, id, changes }: UpdateIngredient): Promise<void> {
    await this.ownership.ingredient(userId, id);
    if (Object.keys(changes).length === 0) return;
    await this.ingredients.update(id, changes);
  }
}
