import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateIngredientCommand } from '@mangia/contracts/ingredients';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class CreateIngredient extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateIngredientCommand,
  ) {
    super();
  }
}

@CommandHandler(CreateIngredient)
export class CreateIngredientHandler implements ICommandHandler<CreateIngredient, CreatedId> {
  constructor(private readonly ingredients: IngredientsRepository) {}

  async execute({ userId, input }: CreateIngredient): Promise<CreatedId> {
    const id = await this.ingredients.insert({ userId, name: input.name, isStaple: input.isStaple });
    return { id };
  }
}
