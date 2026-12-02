import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class UnlinkIngredientProduct extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(UnlinkIngredientProduct)
export class UnlinkIngredientProductHandler implements ICommandHandler<UnlinkIngredientProduct, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
  ) {}

  async execute({ userId, id }: UnlinkIngredientProduct): Promise<void> {
    await this.ownership.ingredient(userId, id);
    await this.ingredients.setProduct(id, null);
  }
}
