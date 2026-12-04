import sharp from 'sharp';
import { ImageUnreadableError } from '../errors/app-error.js';

/** The longest side kept: sharp on a phone screen and a laptop, small enough to load quickly. */
export const MAX_IMAGE_SIDE = 1600;
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_INPUT_PIXELS = 50_000_000;
const WEBP_QUALITY = 80;

export type ProcessedImage = { data: Buffer; width: number; height: number; contentType: 'image/webp' };

/**
 * Turns a photo the cook sent or a recipe page showed into the stored form: upright (EXIF orientation applied, so the
 * metadata can go), at most MAX_IMAGE_SIDE on its longest side, as WebP. Anything sharp cannot read is unreadable.
 */
export async function toStoredImage(bytes: Buffer): Promise<ProcessedImage> {
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) throw new ImageUnreadableError();
  try {
    const { data, info } = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS, animated: false })
      .rotate()
      .resize({ width: MAX_IMAGE_SIDE, height: MAX_IMAGE_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height, contentType: 'image/webp' };
  } catch (error) {
    throw new ImageUnreadableError(error);
  }
}
