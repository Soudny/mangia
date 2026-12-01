import { z } from 'zod';
import { parseCents } from '../../shared/money.js';
import type { ChainPrice, Product, StorePrice } from '../../shared/prices.js';
import { PriceSource } from './price-source.js';

/** Raised when no CIJENE_API_KEY is configured. */
export class PriceLookupNotConfiguredError extends Error {
  constructor() {
    super('Price lookup is not set up');
  }
}

/** Raised when the Cijene API can't be reached or answers unexpectedly. */
export class CijeneApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------------------
// Raw API shapes (validated, never leave this file)
// ---------------------------------------------------------------------------

const priceValue = z.union([z.string(), z.number()]);
const nullableText = z.string().nullish().transform((v) => v ?? null);

const rawChainProduct = z.object({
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

const rawProduct = z.object({
  ean: z.string(),
  brand: nullableText,
  name: nullableText,
  quantity: nullableText,
  unit: nullableText,
  chains: z.array(rawChainProduct),
});

const rawChains = z.object({ chains: z.array(z.string()) });
const rawSearch = z.object({ products: z.array(rawProduct) });

const rawStorePrices = z.object({
  store_prices: z.array(
    z.object({
      chain: z.string(),
      ean: z.string(),
      price_date: z.string(),
      regular_price: priceValue.nullish(),
      special_price: priceValue.nullish(),
      unit_price: priceValue.nullish(),
      best_price_30: priceValue.nullish(),
      anchor_price: priceValue.nullish(),
      store: z.object({
        code: z.string(),
        address: nullableText,
        city: nullableText,
        lat: z.number().nullish(),
        lon: z.number().nullish(),
      }),
    }),
  ),
});

function cents(value: string | number | null | undefined, field: string): number {
  const parsed = parseCents(value);
  if (parsed === null) throw new CijeneApiError(`Unexpected price in ${field}: ${String(value)}`);
  return parsed;
}

function mapProduct(raw: z.infer<typeof rawProduct>): Product {
  return {
    ean: raw.ean,
    brand: raw.brand,
    name: raw.name,
    quantity: raw.quantity,
    unit: raw.unit,
    chains: raw.chains.map(
      (c): ChainPrice => ({
        chain: c.chain,
        name: c.name ?? raw.name ?? '',
        brand: c.brand,
        category: c.category,
        quantity: c.quantity,
        unit: c.unit,
        minCents: cents(c.min_price, 'min_price'),
        maxCents: cents(c.max_price, 'max_price'),
        avgCents: cents(c.avg_price, 'avg_price'),
        priceDate: c.price_date,
      }),
    ),
  };
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

export interface CijeneClientOptions {
  baseUrl: string;
  apiKey?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
  cacheTtlMs?: number;
  cacheMaxEntries?: number;
  now?: () => number;
}

const RETRY_STATUSES = new Set([502, 503, 504]);

/**
 * Typed client for the hosted Cijene API (https://api.cijene.dev).
 * Prices are fetched on demand and only cached in memory.
 */
export class CijeneClient extends PriceSource {
  readonly kind = 'api' as const;
  private readonly baseUrl: string;
  private readonly apiKey: string | undefined;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly cacheTtlMs: number;
  private readonly cacheMaxEntries: number;
  private readonly now: () => number;
  /** Insertion-ordered map used as a small LRU cache: url -> { expires, value }. */
  private readonly cache = new Map<string, { expires: number; value: unknown }>();

  constructor(options: CijeneClientOptions) {
    super();
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.apiKey = options.apiKey || undefined;
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.cacheTtlMs = options.cacheTtlMs ?? 60 * 60 * 1000;
    this.cacheMaxEntries = options.cacheMaxEntries ?? 500;
    this.now = options.now ?? Date.now;
  }

  get isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  /** GET /v1/chains/ */
  async listChains(): Promise<string[]> {
    const data = await this.get('/v1/chains/', {}, rawChains);
    return data!.chains;
  }

  /** GET /v1/products/?q=&chains=&limit=&fuzzy=true */
  async searchProducts(params: { q: string; chains?: readonly string[]; limit?: number }): Promise<Product[]> {
    const data = await this.get(
      '/v1/products/',
      { q: params.q, chains: joinChains(params.chains), limit: String(params.limit ?? 20), fuzzy: 'true' },
      rawSearch,
    );
    return data!.products.map(mapProduct);
  }

  /** GET /v1/products/<ean>/?chains= — null when the barcode is unknown. */
  async getProduct(ean: string, chains?: readonly string[]): Promise<Product | null> {
    const data = await this.get(
      `/v1/products/${encodeURIComponent(ean)}/`,
      { chains: joinChains(chains) },
      rawProduct,
      { notFoundAsNull: true },
    );
    return data ? mapProduct(data) : null;
  }

  /** GET /v1/prices/ — latest prices per individual store (kept for later per-location comparisons). */
  async getStorePrices(params: {
    eans: readonly string[];
    chains?: readonly string[];
    city?: string;
    lat?: number;
    lon?: number;
    distanceKm?: number;
  }): Promise<StorePrice[]> {
    const data = await this.get(
      '/v1/prices/',
      {
        eans: params.eans.join(','),
        chains: joinChains(params.chains),
        city: params.city,
        lat: params.lat?.toString(),
        lon: params.lon?.toString(),
        d: params.distanceKm?.toString(),
      },
      rawStorePrices,
    );
    return data!.store_prices.map((p) => ({
      chain: p.chain,
      ean: p.ean,
      priceDate: p.price_date,
      regularCents: parseCents(p.regular_price),
      specialCents: parseCents(p.special_price),
      unitCents: parseCents(p.unit_price),
      bestPrice30Cents: parseCents(p.best_price_30),
      anchorCents: parseCents(p.anchor_price),
      store: {
        code: p.store.code,
        address: p.store.address,
        city: p.store.city,
        lat: p.store.lat ?? null,
        lon: p.store.lon ?? null,
      },
    }));
  }

  private async get<S extends z.ZodType>(
    path: string,
    query: Record<string, string | undefined>,
    schema: S,
    opts: { notFoundAsNull?: boolean } = {},
  ): Promise<z.infer<S> | null> {
    if (!this.apiKey) throw new PriceLookupNotConfiguredError();

    const url = new URL(this.baseUrl + path);
    for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== '') url.searchParams.set(k, v);
    const key = url.toString();

    const cached = this.cache.get(key);
    if (cached && cached.expires > this.now()) {
      this.cache.delete(key);
      this.cache.set(key, cached); // refresh LRU position
      return cached.value as z.infer<S> | null;
    }
    if (cached) this.cache.delete(key);

    const res = await this.fetchWithRetry(key);
    let value: z.infer<S> | null;
    if (res.status === 404 && opts.notFoundAsNull) {
      value = null;
    } else if (!res.ok) {
      throw new CijeneApiError(`Price API answered ${res.status}`, res.status);
    } else {
      let body: unknown;
      try {
        body = await res.json();
      } catch {
        throw new CijeneApiError('Price API returned invalid JSON');
      }
      const parsed = schema.safeParse(body);
      if (!parsed.success) throw new CijeneApiError(`Price API returned an unexpected shape for ${path}`);
      value = parsed.data;
    }

    this.cache.set(key, { expires: this.now() + this.cacheTtlMs, value });
    while (this.cache.size > this.cacheMaxEntries) {
      const oldest = this.cache.keys().next().value;
      if (oldest === undefined) break;
      this.cache.delete(oldest);
    }
    return value;
  }

  /** One attempt, plus a single retry on 502/503/504 or a network error/timeout. */
  private async fetchWithRetry(url: string): Promise<Response> {
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await this.fetchImpl(url, {
          headers: { Authorization: `Bearer ${this.apiKey}`, Accept: 'application/json' },
          signal: AbortSignal.timeout(this.timeoutMs),
        });
        if (RETRY_STATUSES.has(res.status) && attempt === 0) continue;
        return res;
      } catch (err) {
        if (attempt === 0) continue;
        throw new CijeneApiError(`Price API unreachable: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }
}

function joinChains(chains: readonly string[] | undefined): string | undefined {
  return chains && chains.length > 0 ? chains.join(',') : undefined;
}
