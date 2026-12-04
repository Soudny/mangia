import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateIngredientCommand } from '@mangia/contracts/ingredients';
import { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import { IngredientsRepository } from '../../ingredients.repository.js';

export class CreateIngredient extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateIngredientCommand,
  ) {
    super();
  }
}

/** Adds an ingredient, with its Croatian and English names worked out (when not given) before the command answers. */
@CommandHandler(CreateIngredient)
export class CreateIngredientHandler implements ICommandHandler<CreateIngredient, CreatedId> {
  constructor(
    private readonly ingredients: IngredientsRepository,
    private readonly names: IngredientNames,
  ) {}

  async execute({ userId, input }: CreateIngredient): Promise<CreatedId> {
    const { name, nameHr = null, nameEn = null, isStaple } = input;
    const id = await this.ingredients.insert({ userId, name, nameHr, nameEn, isStaple });
    if (nameHr === null || nameEn === null) await this.names.fillMissingQuietly(userId);
    return { id };
  }
}
