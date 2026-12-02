import { z } from 'zod';
import { parseCents } from '@mangia/contracts/money';
import type { ChainPrice, Product } from '@mangia/contracts/prices';
import { PricesUnavailableError } from '../errors/app-error.js';

export type StorePrice = {
  chain: string;
  ean: string;
  priceDate: string;
  regularCents: number | null;
  specialCents: number | null;
  unitCents: number | null;
  bestPrice30Cents: number | null;
  anchorCents: number | null;
  store: { code: string; address: string | null; city: string | null; lat: number | null; lon: number | null };
};

const priceValue = z.union([z.string(), z.number()]);
const nullableText = z
  .string()
  .nullish()
  .transform((value) => value ?? null);

const RawChainProduct = z.object({
  chain: z.string(),
  code: z.string().nullish(),
  name: z.string().nullish(),
  brand: nullableText,
  category: nullableText,
  unit: nullableText,
  quantity: nullableText,
  min_price: priceValue,
  max_price: priceValue,
  avg_price: priceValue,
  price_date: z.string(),
});

export const RawProduct = z.object({
  ean: z.string(),
  brand: nullableText,
  name: nullableText,
  quantity: nullableText,
  unit: nullableText,
  chains: z.array(RawChainProduct),
});
type RawProduct = z.infer<typeof RawProduct>;

export const RawChains = z.object({ chains: z.array(z.string()) });
export const RawSearch = z.object({ products: z.array(RawProduct) });

const RawStorePrice = z.object({
  chain: z.string(),
  ean: z.string(),
  price_date: z.string(),
  regular_price: priceValue.nullish(),
  special_price: priceValue.nullish(),
  unit_price: priceValue.nullish(),
  best_price_30: priceValue.nullish(),
  anchor_price: priceValue.nullish(),
  store: z.object({ code: z.string(), address: nullableText, city: nullableText, lat: z.number().nullish(), lon: z.number().nullish() }),
});
type RawStorePrice = z.infer<typeof RawStorePrice>;

export const RawStorePrices = z.object({ store_prices: z.array(RawStorePrice) });

function cents(value: string | number, field: string): number {
  const parsed = parseCents(value);
  if (parsed === null) throw new PricesUnavailableError(`Unexpected price in ${field}: ${String(value)}`);
  return parsed;
}

export function toProduct(raw: RawProduct): Product {
  return {
    ean: raw.ean,
    brand: raw.brand,
    name: raw.name,
    quantity: raw.quantity,
    unit: raw.unit,
    chains: raw.chains.map((chain): ChainPrice => ({
      chain: chain.chain,
      name: chain.name ?? raw.name ?? '',
      brand: chain.brand,
      category: chain.category,
      quantity: chain.quantity,
      unit: chain.unit,
      minCents: cents(chain.min_price, 'min_price'),
      maxCents: cents(chain.max_price, 'max_price'),
      avgCents: cents(chain.avg_price, 'avg_price'),
      priceDate: chain.price_date,
    })),
  };
}

export function toStorePrice(raw: RawStorePrice): StorePrice {
  return {
    chain: raw.chain,
    ean: raw.ean,
    priceDate: raw.price_date,
    regularCents: parseCents(raw.regular_price),
    specialCents: parseCents(raw.special_price),
    unitCents: parseCents(raw.unit_price),
    bestPrice30Cents: parseCents(raw.best_price_30),
    anchorCents: parseCents(raw.anchor_price),
    store: {
      code: raw.store.code,
      address: raw.store.address,
      city: raw.store.city,
      lat: raw.store.lat ?? null,
      lon: raw.store.lon ?? null,
    },
  };
}
