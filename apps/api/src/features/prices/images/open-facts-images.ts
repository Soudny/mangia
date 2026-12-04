import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { ResponseCache } from '../../../shared/price-source/response-cache.js';
import { ProductImageSource } from './product-image-source.js';

/**
 * The open product catalogues, asked in this order: food first, then cosmetics and toiletries, then household goods.
 * They share one API, and each keeps its own rate limit.
 */
const CATALOGUES = ['world.openfoodfacts.org', 'world.openbeautyfacts.org', 'world.openproductsfacts.org'];
/** The catalogues ask clients to say who they are; this says which app, and nothing about the cook. */
const USER_AGENT = 'Mangia/1.0 (product photos by barcode)';
const TIMEOUT_MS = 8000;
const DAY_MS = 24 * 60 * 60 * 1000;
const CACHE_SIZE = 5000;
/** Each allows about 100 product reads a minute: look up a few at a time, and remember misses too. */
const AT_A_TIME = 4;

const ProductResponse = z.object({
  status: z.number(),
  product: z.object({ image_front_small_url: z.string().optional(), image_front_url: z.string().optional() }).optional(),
});

const FAILED = Symbol('failed');
/** A catalogue's answer: a photo, none (it has no photo for the product), or a failed lookup. */
type Answer = string | null | typeof FAILED;

/**
 * Product photos from the Open Food Facts catalogues. A barcode with no photo in one is looked up in the next. Only
 * barcodes are sent. Answers are kept for a day, products none of them has a photo of included; a barcode whose
 * lookup failed somewhere is not kept, so it is tried again next time.
 */
export class OpenFactsImages extends ProductImageSource {
  private readonly logger = new Logger(OpenFactsImages.name);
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
    let hasFailed = false;
    for (const catalogue of CATALOGUES) {
      const answer = await this.askCatalogue(catalogue, ean);
      if (answer === FAILED) hasFailed = true;
      else if (answer !== null) return this.remember(ean, answer);
    }
    return hasFailed ? null : this.remember(ean, null);
  }

  private async askCatalogue(catalogue: string, ean: string): Promise<Answer> {
    try {
      const response = await this.fetcher(`https://${catalogue}/api/v2/product/${ean}?fields=image_front_small_url,image_front_url`, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`status ${String(response.status)}`);
      const body = ProductResponse.parse(await response.json());
      return body.status === 1 ? (body.product?.image_front_small_url ?? body.product?.image_front_url ?? null) : null;
    } catch (error) {
      this.logger.warn(`Photo lookup at ${catalogue} failed for ${ean}: ${error instanceof Error ? error.message : String(error)}`);
      return FAILED;
    }
  }

  private remember(ean: string, url: string | null): string | null {
    this.cache.set(ean, url);
    return url;
  }
}
