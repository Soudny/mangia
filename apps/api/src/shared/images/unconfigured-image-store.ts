import { ImagesNotSetUpError } from '../errors/app-error.js';
import { ImageStore, type StoredImage } from './image-store.js';

/** Where there is no bucket and no folder: storing says so, and there is nothing to read or delete. */
export class UnconfiguredImageStore extends ImageStore {
  put(): Promise<void> {
    return Promise.reject(new ImagesNotSetUpError());
  }

  get(): Promise<StoredImage | null> {
    return Promise.resolve(null);
  }

  delete(): Promise<void> {
    return Promise.resolve();
  }
}
