import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ReadRecipeSourceQuery, RecipeDraft } from '@mangia/contracts/dishes';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import { hasRecipe, toRecipeDraft } from '../../domain/recipe-draft.js';
import { RecipeReader } from '../../recipe-source/recipe-reader.js';

export class ReadRecipeSource extends Query<RecipeDraft> {
  constructor(readonly source: ReadRecipeSourceQuery) {
    super();
  }
}

@QueryHandler(ReadRecipeSource)
export class ReadRecipeSourceHandler implements IQueryHandler<ReadRecipeSource, RecipeDraft> {
  constructor(private readonly reader: RecipeReader) {}

  async execute({ source }: ReadRecipeSource): Promise<RecipeDraft> {
    const extraction = await this.reader.read(source);
    if (!hasRecipe(extraction)) throw new RecipeNotFoundError(extraction.problem?.trim() ?? '');
    return toRecipeDraft(extraction);
  }
}
