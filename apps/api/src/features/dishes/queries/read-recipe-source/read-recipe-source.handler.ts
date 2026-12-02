import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ReadRecipeSourceQuery, RecipeDraft } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../../../shared/cookbook-graph/graph.js';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import { hasRecipe, toRecipeDraft, type CookbookCatalogue } from '../../domain/recipe-draft.js';
import { isVideoUrl } from '../../domain/video-url.js';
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
  constructor(
    private readonly reader: RecipeReader,
    private readonly transcripts: VideoTranscripts,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, source }: ReadRecipeSource): Promise<RecipeDraft> {
    const [transcript, graph] = await Promise.all([
      source.kind === 'url' && isVideoUrl(source.url) ? this.transcripts.get(source.url) : null,
      this.graphs.load(userId),
    ]);
    const catalogue = toCatalogue(graph);
    const extraction = await this.reader.read(source, transcript, catalogue);
    if (!hasRecipe(extraction)) throw new RecipeNotFoundError(extraction.problem?.trim() ?? '');
    return toRecipeDraft(extraction, catalogue);
  }
}
