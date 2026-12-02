import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { LinkIngredientProductCommand } from '@mangia/contracts/ingredients';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class LinkIngredientProduct extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly product: LinkIngredientProductCommand,
  ) {
    super();
  }
}

@CommandHandler(LinkIngredientProduct)
export class LinkIngredientProductHandler implements ICommandHandler<LinkIngredientProduct, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
  ) {}

  async execute({ userId, id, product }: LinkIngredientProduct): Promise<void> {
    await this.ownership.ingredient(userId, id);
    await this.ingredients.setProduct(id, product);
  }
}
