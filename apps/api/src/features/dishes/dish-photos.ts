import { Injectable } from '@nestjs/common';
import { replaceImages, splitImages, type ImageSource } from '@mangia/contracts/images';
import { ValidationError } from '../../shared/errors/app-error.js';
import { ImageSaver } from '../../shared/images/image-saver.js';
import { ImagesRepository } from '../../shared/images/images.repository.js';

/** How many linked step photos one method may bring in: a recipe page rarely has more steps. */
const MAX_LINKED_PHOTOS = 40;

/** Makes the photos a dish or a method points at the cook's own stored ones, saving linked ones from recipe pages. */
@Injectable()
export class DishPhotos {
  constructor(
    private readonly saver: ImageSaver,
    private readonly images: ImagesRepository,
  ) {}

  /** The cook's stored image id; throws when it is not theirs. */
  async owned(userId: string, id: string): Promise<string> {
    if (!(await this.images.isOwned(userId, id))) throw new ValidationError('unknown_reference', 'Unknown image');
    return id;
  }

  /** The stored photo for a dish: theirs, or saved from a page (null when it could not be had). */
  async photo(userId: string, source: ImageSource | null): Promise<string | null> {
    if (!source) return null;
    return source.kind === 'stored' ? this.owned(userId, source.id) : this.saver.saveFrom(userId, source.url);
  }

  /** The method with its linked step photos saved and pointed at; one that could not be had is dropped. */
  async method(userId: string, instructions: string): Promise<string> {
    const urls = [...new Set(splitImages(instructions).images.flatMap((image) => (image.kind === 'url' ? [image.url] : [])))];
    if (urls.length === 0) return instructions;
    const saved = new Map<string, string | null>();
    await Promise.all(
      urls.map(async (url, index) => {
        saved.set(url, index < MAX_LINKED_PHOTOS ? await this.saver.saveFrom(userId, url) : null);
      }),
    );
    return replaceImages(instructions, (source) => {
      if (source.kind === 'stored') return source;
      const id = saved.get(source.url);
      return id ? { kind: 'stored', id } : null;
    });
  }
}
