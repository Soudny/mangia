import { z } from 'zod';
import { Ean } from '../ingredients/linked-products.js';

export const ChainPrice = z.object({
  chain: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  category: z.string().nullable(),
  quantity: z.string().nullable(),
  unit: z.string().nullable(),
  minCents: z.number().int(),
  maxCents: z.number().int(),
  avgCents: z.number().int(),
  priceDate: z.string(),
});
export type ChainPrice = z.infer<typeof ChainPrice>;

export const Product = z.object({
  ean: z.string(),
  brand: z.string().nullable(),
  name: z.string().nullable(),
  quantity: z.string().nullable(),
  unit: z.string().nullable(),
  chains: z.array(ChainPrice),
});
export type Product = z.infer<typeof Product>;

const SearchText = z.string().trim().min(2).max(100);

export const SearchProductsQuery = z.object({
  q: SearchText,
  /** Other names to search by too, like an ingredient's Croatian and English names (`also=…&also=…`). */
  also: z.preprocess((value) => (typeof value === 'string' ? [value] : value), z.array(SearchText).max(2)).default([]),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type SearchProductsQuery = z.infer<typeof SearchProductsQuery>;

export const EanParams = z.object({ ean: Ean });
export type EanParams = z.infer<typeof EanParams>;

export const PRICE_SOURCES = ['api', 'archive'] as const;
export const PriceSourceKind = z.enum(PRICE_SOURCES);
export type PriceSourceKind = z.infer<typeof PriceSourceKind>;

export const PriceStatus = z.object({
  isConfigured: z.boolean(),
  source: PriceSourceKind,
  asOf: z.string().nullable(),
});
export type PriceStatus = z.infer<typeof PriceStatus>;
