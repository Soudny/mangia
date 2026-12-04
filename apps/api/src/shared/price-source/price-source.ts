import type { Product, PriceSourceKind } from '@mangia/contracts/prices';
import { mergeSearches } from './merge-searches.js';

export type ProductSearch = { q: string; chains?: readonly string[]; limit?: number };

const DEFAULT_LIMIT = 20;
const MIN_QUERY = 2;

export abstract class PriceSource {
  abstract readonly kind: PriceSourceKind;

  abstract get isConfigured(): boolean;

  abstract searchProducts(search: ProductSearch): Promise<Product[]>;

  abstract getProduct(ean: string, chains?: readonly string[]): Promise<Product | null>;

  /**
   * Products found by any of the names, such as an ingredient's own, Croatian and English ones: stores label the same
   * thing either way ("Kikiriki maslac", "Peanut butter"). Each name's best matches come first.
   */
  async searchAnyName(names: readonly string[], search: Omit<ProductSearch, 'q'>): Promise<Product[]> {
    const queries = [...new Set(names.map((name) => name.trim()).filter((name) => name.length >= MIN_QUERY))];
    const results = await Promise.all(queries.map((q) => this.searchProducts({ ...search, q })));
    return mergeSearches(results, search.limit ?? DEFAULT_LIMIT);
  }

  asOf(): string | null {
    return null;
  }
}
