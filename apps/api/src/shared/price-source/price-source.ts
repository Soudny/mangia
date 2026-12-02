import type { Product, PriceSourceKind } from '@mangia/contracts/prices';

export type ProductSearch = { q: string; chains?: readonly string[]; limit?: number };

export abstract class PriceSource {
  abstract readonly kind: PriceSourceKind;

  abstract get isConfigured(): boolean;

  abstract searchProducts(search: ProductSearch): Promise<Product[]>;

  abstract getProduct(ean: string, chains?: readonly string[]): Promise<Product | null>;

  asOf(): string | null {
    return null;
  }
}
