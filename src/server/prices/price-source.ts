import type { Product } from '../../shared/prices.js';

/**
 * Where product prices come from. Injected by this class; the module picks the hosted Cijene API
 * (CijeneClient) or our copy of the latest daily archive (ArchivePriceSource).
 */
export abstract class PriceSource {
  abstract readonly kind: 'api' | 'archive';

  /** False when prices can't be looked up at all (no API key, or no archive imported yet). */
  abstract get isConfigured(): boolean;

  /** Searches products by name and brand at the given chains. */
  abstract searchProducts(params: { q: string; chains?: readonly string[]; limit?: number }): Promise<Product[]>;

  /** One product by barcode at the given chains; null when unknown. */
  abstract getProduct(ean: string, chains?: readonly string[]): Promise<Product | null>;

  /** Date (YYYY-MM-DD) of the prices on hand, when known. */
  asOf(): string | null {
    return null;
  }
}
