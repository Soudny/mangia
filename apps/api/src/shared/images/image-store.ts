/** A stored image's bytes and type. */
export type StoredImage = { body: Buffer; contentType: string };

/**
 * Keeps image files by key. The Nest provider token is the class itself. Implementations throw
 * ImagesNotSetUpError when there is nowhere to keep them and ImagesUnavailableError when the store fails.
 */
export abstract class ImageStore {
  abstract put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** The image, or null when there is none under that key. */
  abstract get(key: string): Promise<StoredImage | null>;
  abstract delete(keys: readonly string[]): Promise<void>;
}
