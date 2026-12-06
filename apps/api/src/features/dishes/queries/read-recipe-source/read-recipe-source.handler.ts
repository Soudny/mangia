import { Logger } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { DraftRecipeIngredient, ReadRecipeSourceQuery, RecipeDraft } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../../../shared/cookbook-graph/graph.js';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import { requestLang } from '../../../../shared/http/request-lang.js';
import type { CookbookCatalogue } from '../../domain/catalogue.js';
import {
  allIngredients,
  applyMatches,
  fromAllIngredients,
  ingredientsToMatch,
  type MatchContext,
} from '../../domain/ingredient-matching.js';
import { hasRecipe, toRecipeDraft } from '../../domain/recipe-draft.js';
import { IngredientMatcher } from '../../recipe-source/ingredient-matcher.js';
import { RecipeReader } from '../../recipe-source/recipe-reader.js';
import { SourceMaterials } from '../../recipe-source/source-material.js';

export class ReadRecipeSource extends Query<RecipeDraft> {
  constructor(
    readonly userId: string,
    readonly source: ReadRecipeSourceQuery,
  ) {
    super();
  }
}

const toCatalogue = (graph: CookbookGraph): CookbookCatalogue => ({
  ingredients: [...graph.ingredients.values()].map(({ id, name, nameHr, nameEn }) => ({ id, name, nameHr, nameEn })),
  components: [...graph.dishes.values()].filter((dish) => dish.kind === 'component').map(({ id, name }) => ({ id, name })),
});

@QueryHandler(ReadRecipeSource)
export class ReadRecipeSourceHandler implements IQueryHandler<ReadRecipeSource, RecipeDraft> {
  private readonly logger = new Logger(ReadRecipeSourceHandler.name);

  constructor(
    private readonly reader: RecipeReader,
    private readonly matcher: IngredientMatcher,
    private readonly materials: SourceMaterials,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, source: asked }: ReadRecipeSource): Promise<RecipeDraft> {
    // The recipe is written in the language the cook picked, translated when the source is in the other; without one,
    // in the language their app is in.
    const language = asked.language ?? requestLang();
    const source = { ...asked, language };
    const [{ transcript, photos }, graph] = await Promise.all([this.materials.gather(source), this.graphs.load(userId)]);
    const catalogue = toCatalogue(graph);
    const extraction = await this.reader.read(source, transcript, photos);
    if (!hasRecipe(extraction)) throw new RecipeNotFoundError(extraction.problem?.trim() ?? '');
    const draft = toRecipeDraft(extraction, catalogue, { fallbackImageUrl: photos.dish, language });
    const matched = await this.matched(allIngredients(draft.ingredients), { catalogue, language });
    return { ...draft, ingredients: fromAllIngredients(draft.ingredients, matched) };
  }

  /** Matches what the names alone did not. Matching only helps, so when it fails the cook still gets the recipe. */
  private async matched(ingredients: DraftRecipeIngredient[], context: MatchContext): Promise<DraftRecipeIngredient[]> {
    const open = ingredientsToMatch(ingredients, context);
    if (open.length === 0) return ingredients;
    try {
      return applyMatches(ingredients, await this.matcher.match(open, context), context.catalogue);
    } catch (error) {
      this.logger.warn(`Matching ingredients failed: ${error instanceof Error ? error.message : String(error)}`);
      return ingredients;
    }
  }
}
