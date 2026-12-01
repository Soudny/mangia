import { z } from 'zod';
import { CHAIN_CODES } from './chains.js';

/** One chain's price for a product (from the Cijene API, in cents). */
export interface ChainPrice {
  chain: string;
  name: string;
  brand: string | null;
  category: string | null;
  quantity: string | null;
  unit: string | null;
  minCents: number;
  maxCents: number;
  avgCents: number;
  /** YYYY-MM-DD the prices were published. */
  priceDate: string;
}

export interface Product {
  ean: string;
  brand: string | null;
  name: string | null;
  quantity: string | null;
  unit: string | null;
  chains: ChainPrice[];
}

/** Latest price at one individual store. */
export interface StorePrice {
  chain: string;
  ean: string;
  priceDate: string;
  regularCents: number | null;
  specialCents: number | null;
  unitCents: number | null;
  bestPrice30Cents: number | null;
  anchorCents: number | null;
  store: {
    code: string;
    address: string | null;
    city: string | null;
    lat: number | null;
    lon: number | null;
  };
}

/** "Dukat Gouda 400 g": brand, name and size, without repeating the size. */
export function productLabel(p: Pick<Product, 'brand' | 'name' | 'quantity' | 'unit'>): string {
  const parts: string[] = [];
  const name = p.name?.trim() ?? '';
  if (p.brand && !name.toLowerCase().startsWith(p.brand.toLowerCase())) parts.push(p.brand.trim());
  if (name) parts.push(name);
  if (p.quantity && p.unit) {
    const size = `${p.quantity} ${p.unit}`;
    const compact = size.replace(/\s+/g, '').toLowerCase();
    if (!name.replace(/\s+/g, '').toLowerCase().includes(compact)) parts.push(size);
  }
  return parts.join(' ') || 'Unnamed product';
}

/** The cheapest chain price of a product, if any. */
export function cheapestChain(p: Product): ChainPrice | null {
  let best: ChainPrice | null = null;
  for (const c of p.chains) if (!best || c.minCents < best.minCents) best = c;
  return best;
}

export const chainCodeSchema = z.string().refine((c) => CHAIN_CODES.includes(c), 'Unknown chain');

export const setPreferredChainsSchema = z.object({
  chains: z.array(chainCodeSchema).max(CHAIN_CODES.length).transform((c) => [...new Set(c)]),
});
export type SetPreferredChainsInput = z.infer<typeof setPreferredChainsSchema>;

export const productSearchSchema = z.object({
  q: z.string().trim().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const eanSchema = z.string().trim().regex(/^\d{4,14}$/, 'Invalid barcode');

export interface PreferredChains {
  /** Chains the user picked (may be empty). */
  selected: string[];
  /** Chains used for searches and plans: the picked ones, or all when none are picked. */
  effective: string[];
  usingAll: boolean;
}

export interface PriceStatus {
  configured: boolean;
  /** The hosted Cijene API, or our copy of its latest daily archive. */
  source: 'api' | 'archive';
  /** Date of the imported archive (archive source only). */
  asOf: string | null;
}
