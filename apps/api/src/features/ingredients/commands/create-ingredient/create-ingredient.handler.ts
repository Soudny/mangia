import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateIngredientCommand } from '@mangia/contracts/ingredients';
import { ConflictError } from '../../../../shared/errors/app-error.js';
import { nameInLang } from '../../../../shared/ingredient-names/ingredient-name-sql.js';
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

/**
 * Adds an ingredient by its name in the cook's language, unless they already have one going by that name in either
 * language. Its name in the other language and where in the store it is found are worked out before the command answers.
 */
@CommandHandler(CreateIngredient)
export class CreateIngredientHandler implements ICommandHandler<CreateIngredient, CreatedId> {
  constructor(
    private readonly ingredients: IngredientsRepository,
    private readonly names: IngredientNames,
  ) {}

  async execute({ userId, input }: CreateIngredient): Promise<CreatedId> {
    if (await this.ingredients.hasNamed(userId, [input.name])) throw ConflictError.alreadyExists();
    const id = await this.ingredients.insert({ userId, ...nameInLang(input.name), isStaple: input.isStaple });
    await this.names.fillMissingQuietly(userId);
    return { id };
  }
}
