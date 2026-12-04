import { z } from 'zod';
import { Ean } from '../ingredients/index.js';

export const MAX_IMAGE_EANS = 30;

/** Which products' photos to look up: barcodes, comma-separated in the query string. */
export const GetProductImagesQuery = z.object({
  eans: z
    .string()
    .transform((value) => [
      ...new Set(
        value
          .split(',')
          .map((ean) => ean.trim())
          .filter((ean) => ean !== ''),
      ),
    ])
    .pipe(z.array(Ean).min(1).max(MAX_IMAGE_EANS)),
});
export type GetProductImagesQuery = z.infer<typeof GetProductImagesQuery>;

/** A photo URL per barcode, or null when the product catalogue has none. */
export const ProductImages = z.object({ images: z.record(z.string(), z.string().nullable()) });
export type ProductImages = z.infer<typeof ProductImages>;
