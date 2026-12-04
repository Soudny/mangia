import { Logger } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { DraftIngredient, ReadRecipeSourceQuery, RecipeDraft } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../../../shared/cookbook-graph/graph.js';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import type { CookbookCatalogue } from '../../domain/catalogue.js';
import { applyMatches, ingredientsToMatch, type MatchContext } from '../../domain/ingredient-matching.js';
import { hasRecipe, toRecipeDraft } from '../../domain/recipe-draft.js';
import { isVideoUrl } from '../../domain/video-url.js';
import { IngredientMatcher } from '../../recipe-source/ingredient-matcher.js';
import { RecipeReader } from '../../recipe-source/recipe-reader.js';
import { VideoTranscripts } from '../../recipe-source/video-transcripts.js';

export class ReadRecipeSource extends Query<RecipeDraft> {
  constructor(
    readonly userId: string,
    readonly source: ReadRecipeSourceQuery,
  ) {
    super();
  }
}

const toCatalogue = (graph: CookbookGraph): CookbookCatalogue => ({
  ingredients: [...graph.ingredients.values()].map(({ id, name }) => ({ id, name })),
  components: [...graph.dishes.values()].filter((dish) => dish.kind === 'component').map(({ id, name }) => ({ id, name })),
});

@QueryHandler(ReadRecipeSource)
export class ReadRecipeSourceHandler implements IQueryHandler<ReadRecipeSource, RecipeDraft> {
  private readonly logger = new Logger(ReadRecipeSourceHandler.name);

  constructor(
    private readonly reader: RecipeReader,
    private readonly matcher: IngredientMatcher,
    private readonly transcripts: VideoTranscripts,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, source }: ReadRecipeSource): Promise<RecipeDraft> {
    const [transcript, graph] = await Promise.all([
      source.kind === 'url' && isVideoUrl(source.url) ? this.transcripts.get(source.url) : null,
      this.graphs.load(userId),
    ]);
    const catalogue = toCatalogue(graph);
    const extraction = await this.reader.read(source, transcript);
    if (!hasRecipe(extraction)) throw new RecipeNotFoundError(extraction.problem?.trim() ?? '');
    const draft = toRecipeDraft(extraction, catalogue);
    return { ...draft, ingredients: await this.matched(draft.ingredients, { catalogue, language: source.language ?? null }) };
  }

  /** Matches what the names alone did not. Matching only helps, so when it fails the cook still gets the recipe. */
  private async matched(ingredients: DraftIngredient[], context: MatchContext): Promise<DraftIngredient[]> {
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
