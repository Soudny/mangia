import type { z } from 'zod';
import type { Product } from '@mangia/contracts/prices';
import { PricesNotSetUpError, PricesUnavailableError } from '../errors/app-error.js';
import { RawChains, RawProduct, RawSearch, RawStorePrices, toProduct, toStorePrice, type StorePrice } from './cijene-responses.js';
import { PriceSource, type ProductSearch } from './price-source.js';
import { ResponseCache } from './response-cache.js';

export type CijeneClientOptions = {
  baseUrl: string;
  apiKey?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
  cacheTtlMs?: number;
  cacheMaxEntries?: number;
  now?: () => number;
};

export type StorePriceSearch = {
  eans: readonly string[];
  chains?: readonly string[];
  city?: string;
  lat?: number;
  lon?: number;
  distanceKm?: number;
};

type QueryParams = Record<string, string | undefined>;

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_CACHE_TTL_MS = 60 * 60 * 1000;
const DEFAULT_CACHE_MAX_ENTRIES = 500;
const DEFAULT_SEARCH_LIMIT = 20;
const NOT_FOUND = 404;
const RETRY_STATUSES = new Set([502, 503, 504]);

const joinChains = (chains: readonly string[] | undefined): string | undefined => (chains?.length ? chains.join(',') : undefined);

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class CijeneClient extends PriceSource {
  readonly kind = 'api' as const;
  private readonly baseUrl: string;
  private readonly apiKey: string | undefined;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly cache: ResponseCache;

  constructor(options: CijeneClientOptions) {
    super();
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.apiKey = options.apiKey === '' ? undefined : options.apiKey;
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.cache = new ResponseCache(
      options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS,
      options.cacheMaxEntries ?? DEFAULT_CACHE_MAX_ENTRIES,
      options.now ?? Date.now,
    );
  }

  get isConfigured(): boolean {
    return this.apiKey !== undefined;
  }

  async listChains(): Promise<string[]> {
    const data = await this.get('/v1/chains/', {}, RawChains);
    return data.chains;
  }

  async searchProducts({ q, chains, limit }: ProductSearch): Promise<Product[]> {
    const query = { q, chains: joinChains(chains), limit: String(limit ?? DEFAULT_SEARCH_LIMIT), fuzzy: 'true' };
    const data = await this.get('/v1/products/', query, RawSearch);
    return data.products.map(toProduct);
  }

  async getProduct(ean: string, chains?: readonly string[]): Promise<Product | null> {
    const data = await this.find(`/v1/products/${encodeURIComponent(ean)}/`, { chains: joinChains(chains) }, RawProduct);
    return data ? toProduct(data) : null;
  }

  async getStorePrices(search: StorePriceSearch): Promise<StorePrice[]> {
    const query = {
      eans: search.eans.join(','),
      chains: joinChains(search.chains),
      city: search.city,
      lat: search.lat?.toString(),
      lon: search.lon?.toString(),
      d: search.distanceKm?.toString(),
    };
    const data = await this.get('/v1/prices/', query, RawStorePrices);
    return data.store_prices.map(toStorePrice);
  }

  private async get<S extends z.ZodType>(path: string, query: QueryParams, schema: S): Promise<z.infer<S>> {
    const data = await this.request(path, query, schema, false);
    if (data === null) throw new PricesUnavailableError(`Price API answered ${NOT_FOUND}`);
    return data;
  }

  private find<S extends z.ZodType>(path: string, query: QueryParams, schema: S): Promise<z.infer<S> | null> {
    return this.request(path, query, schema, true);
  }

  private async request<S extends z.ZodType>(
    path: string,
    query: QueryParams,
    schema: S,
    isNotFoundNull: boolean,
  ): Promise<z.infer<S> | null> {
    if (!this.apiKey) throw new PricesNotSetUpError();
    const url = this.buildUrl(path, query);
    if (this.cache.has(url)) return this.cache.get(url) as z.infer<S> | null;
    const response = await this.fetchWithRetry(url);
    const value = response.status === NOT_FOUND && isNotFoundNull ? null : await this.readBody(response, path, schema);
    this.cache.set(url, value);
    return value;
  }

  private buildUrl(path: string, query: QueryParams): string {
    const url = new URL(this.baseUrl + path);
    for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== '') url.searchParams.set(key, value);
    return url.toString();
  }

  private async readBody<S extends z.ZodType>(response: Response, path: string, schema: S): Promise<z.infer<S>> {
    if (!response.ok) throw new PricesUnavailableError(`Price API answered ${response.status}`);
    const body: unknown = await response.json().catch((error: unknown) => {
      throw new PricesUnavailableError('Price API returned invalid JSON', error);
    });
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new PricesUnavailableError(`Price API returned an unexpected shape for ${path}`);
    return parsed.data;
  }

  private async fetchWithRetry(url: string): Promise<Response> {
    const first = await this.fetchOnce(url).catch(() => null);
    if (first && !RETRY_STATUSES.has(first.status)) return first;
    return this.fetchOnce(url).catch((error: unknown) => {
      throw new PricesUnavailableError(`Price API unreachable: ${errorMessage(error)}`, error);
    });
  }

  private fetchOnce(url: string): Promise<Response> {
    return this.fetchImpl(url, {
      headers: { Authorization: `Bearer ${this.apiKey ?? ''}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(this.timeoutMs),
    });
  }
}
