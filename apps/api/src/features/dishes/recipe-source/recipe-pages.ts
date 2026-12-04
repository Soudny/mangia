import { Injectable } from '@nestjs/common';
import { fetchPublicPage } from '../../../shared/images/remote-image.js';
import { NO_PAGE_PHOTOS, pagePhotos, type PagePhotos } from '../domain/page-photos.js';

/** Finds the photos a recipe page shows. The Nest provider token is the class itself. */
export abstract class RecipePages {
  /** The page's photos; none when the page cannot be had. */
  abstract photos(url: string): Promise<PagePhotos>;
}

@Injectable()
export class WebRecipePages extends RecipePages {
  async photos(url: string): Promise<PagePhotos> {
    const html = await fetchPublicPage(url);
    return html ? pagePhotos(html, url) : NO_PAGE_PHOTOS;
  }
}
