import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { ResponseCache } from '../../../shared/price-source/response-cache.js';
import { ProductImageSource } from './product-image-source.js';

const BASE_URL = 'https://world.openfoodfacts.org/api/v2/product';
/** Open Food Facts asks clients to say who they are; this says which app, and nothing about the cook. */
const USER_AGENT = 'Mangia/1.0 (product photos by barcode)';
const TIMEOUT_MS = 8000;
const DAY_MS = 24 * 60 * 60 * 1000;
const CACHE_SIZE = 5000;
/** Its rate limit is about 100 product reads a minute: look up a few at a time, and remember misses too. */
const AT_A_TIME = 4;

const ProductResponse = z.object({
  status: z.number(),
  product: z.object({ image_front_small_url: z.string().optional(), image_front_url: z.string().optional() }).optional(),
});

/**
 * Product photos from Open Food Facts, an open product catalogue. Only barcodes are sent. Answers are kept for a
 * day, products it does not know included; a failed lookup is not kept, so it is tried again next time.
 */
export class OpenFoodFactsImages extends ProductImageSource {
  private readonly logger = new Logger(OpenFoodFactsImages.name);
  private readonly cache = new ResponseCache(DAY_MS, CACHE_SIZE, Date.now);

  constructor(private readonly fetcher: typeof fetch = fetch) {
    super();
  }

  async imagesOf(eans: readonly string[]): Promise<Map<string, string | null>> {
    const images = new Map<string, string | null>();
    const missing = eans.filter((ean) => {
      if (!this.cache.has(ean)) return true;
      images.set(ean, this.cache.get(ean) as string | null);
      return false;
    });
    for (let start = 0; start < missing.length; start += AT_A_TIME) {
      const batch = missing.slice(start, start + AT_A_TIME);
      const found = await Promise.all(batch.map((ean) => this.lookUp(ean)));
      for (const [index, ean] of batch.entries()) images.set(ean, found[index] ?? null);
    }
    return images;
  }

  private async lookUp(ean: string): Promise<string | null> {
    try {
      const response = await this.fetcher(`${BASE_URL}/${ean}?fields=image_front_small_url,image_front_url`, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404) return this.remember(ean, null);
      if (!response.ok) throw new Error(`status ${String(response.status)}`);
      const body = ProductResponse.parse(await response.json());
      const url = body.status === 1 ? (body.product?.image_front_small_url ?? body.product?.image_front_url ?? null) : null;
      return this.remember(ean, url);
    } catch (error) {
      this.logger.warn(`Photo lookup failed for ${ean}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  private remember(ean: string, url: string | null): string | null {
    this.cache.set(ean, url);
    return url;
  }
}
