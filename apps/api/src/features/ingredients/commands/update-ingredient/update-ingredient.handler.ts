import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { ConflictError } from '../../../../shared/errors/app-error.js';
import { IngredientNames } from '../../../../shared/ingredient-names/ingredient-names.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { givenNames, ingredientChanges, needsTranslation } from '../../domain/ingredient-changes.js';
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

/**
 * Changes an ingredient. Its names may not be another of the cook's ingredients'; one cleared is worked out again
 * before the command answers.
 */
@CommandHandler(UpdateIngredient)
export class UpdateIngredientHandler implements ICommandHandler<UpdateIngredient, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly ingredients: IngredientsRepository,
    private readonly names: IngredientNames,
  ) {}

  async execute({ userId, id, changes }: UpdateIngredient): Promise<void> {
    const current = await this.ownership.ingredient(userId, id);
    if (Object.keys(changes).length === 0) return;
    const write = ingredientChanges(current, changes);
    if (await this.ingredients.hasNamed(userId, givenNames(write), id)) throw ConflictError.alreadyExists();
    await this.ingredients.update(id, write);
    if (needsTranslation(write)) await this.names.fillMissingQuietly(userId);
  }
}
