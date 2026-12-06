import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ImageUnreadableError } from '../errors/app-error.js';
import { toStoredImage } from './image-processing.js';
import { ImageStore } from './image-store.js';
import { ImagesRepository, imageKey } from './images.repository.js';
import { fetchRemoteImage } from './remote-image.js';

/** Stores photos: ones the cook uploads, and ones recipe pages show. */
@Injectable()
export class ImageSaver {
  private readonly logger = new Logger(ImageSaver.name);

  constructor(
    private readonly store: ImageStore,
    private readonly images: ImagesRepository,
  ) {}

  /** Stores a photo for the cook; answers its id. Throws ImageUnreadableError when it is not a photo. */
  async save(userId: string, bytes: Buffer): Promise<string> {
    const image = await toStoredImage(bytes);
    const id = randomUUID();
    await this.store.put(imageKey(id), image.data, image.contentType);
    await this.images.insert({ id, userId, width: image.width, height: image.height, byteSize: image.data.length });
    return id;
  }

  /** Copies a stored photo for the cook, as their own; answers the copy's id, or null when the photo is gone. */
  async copy(userId: string, id: string): Promise<string | null> {
    const [size, stored] = await Promise.all([this.images.find(id), this.store.get(imageKey(id))]);
    if (!size || !stored) return null;
    const copyId = randomUUID();
    await this.store.put(imageKey(copyId), stored.body, stored.contentType);
    await this.images.insert({ id: copyId, userId, ...size });
    return copyId;
  }

  /** Stores a photo a page shows; answers null when it cannot be had or read, since a recipe is fine without it. */
  async saveFrom(userId: string, url: string): Promise<string | null> {
    const bytes = await fetchRemoteImage(url);
    if (!bytes) return null;
    try {
      return await this.save(userId, bytes);
    } catch (error) {
      if (!(error instanceof ImageUnreadableError)) throw error;
      this.logger.warn(`Skipped a photo that could not be read: ${url}`);
      return null;
    }
  }
}
