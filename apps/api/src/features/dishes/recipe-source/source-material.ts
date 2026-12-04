import { Injectable } from '@nestjs/common';
import type { ReadRecipeSourceQuery } from '@mangia/contracts/dishes';
import { NO_PAGE_PHOTOS, videoThumbnail, type PagePhotos } from '../domain/page-photos.js';
import { isVideoUrl } from '../domain/video-url.js';
import { RecipePages } from './recipe-pages.js';
import { VideoTranscripts } from './video-transcripts.js';

/** What the reader gets besides the source itself: a video's transcript, and the photos the link shows. */
export type SourceMaterial = { transcript: string | null; photos: PagePhotos };

/** Gathers what goes with a recipe source: a video's transcript and thumbnail, or a recipe page's photos. */
@Injectable()
export class SourceMaterials {
  constructor(
    private readonly transcripts: VideoTranscripts,
    private readonly pages: RecipePages,
  ) {}

  async gather(source: ReadRecipeSourceQuery): Promise<SourceMaterial> {
    if (source.kind !== 'url') return { transcript: null, photos: NO_PAGE_PHOTOS };
    if (isVideoUrl(source.url)) {
      return { transcript: await this.transcripts.get(source.url), photos: { dish: videoThumbnail(source.url), steps: [] } };
    }
    return { transcript: null, photos: await this.pages.photos(source.url) };
  }
}
