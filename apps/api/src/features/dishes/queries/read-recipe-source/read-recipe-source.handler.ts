import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ReadRecipeSourceQuery, RecipeDraft } from '@mangia/contracts/dishes';
import { RecipeNotFoundError } from '../../../../shared/errors/app-error.js';
import { hasRecipe, toRecipeDraft } from '../../domain/recipe-draft.js';
import { isVideoUrl } from '../../domain/video-url.js';
import { RecipeReader } from '../../recipe-source/recipe-reader.js';
import { VideoTranscripts } from '../../recipe-source/video-transcripts.js';

export class ReadRecipeSource extends Query<RecipeDraft> {
  constructor(readonly source: ReadRecipeSourceQuery) {
    super();
  }
}

@QueryHandler(ReadRecipeSource)
export class ReadRecipeSourceHandler implements IQueryHandler<ReadRecipeSource, RecipeDraft> {
  constructor(
    private readonly reader: RecipeReader,
    private readonly transcripts: VideoTranscripts,
  ) {}

  async execute({ source }: ReadRecipeSource): Promise<RecipeDraft> {
    const transcript = source.kind === 'url' && isVideoUrl(source.url) ? await this.transcripts.get(source.url) : null;
    const extraction = await this.reader.read(source, transcript);
    if (!hasRecipe(extraction)) throw new RecipeNotFoundError(extraction.problem?.trim() ?? '');
    return toRecipeDraft(extraction);
  }
}
