import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { LinkedProduct } from '@mangia/contracts/ingredients';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

/** Sets the store products an ingredient is bought as: the preferred one first, then alternatives. */
export class SetIngredientProducts extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly products: LinkedProduct[],
  ) {
    super();
  }
}

@CommandHandler(SetIngredientProducts)
export class SetIngredientProductsHandler implements ICommandHandler<SetIngredientProducts, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
  ) {}

  async execute({ userId, id, products }: SetIngredientProducts): Promise<void> {
    await this.ownership.ingredient(userId, id);
    await this.ingredients.setProducts(id, products);
  }
}
