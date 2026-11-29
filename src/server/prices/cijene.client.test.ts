import { describe, expect, it, vi } from 'vitest';
import { CijeneApiError, CijeneClient, PriceLookupNotConfiguredError } from './cijene.client.js';

const product = {
  ean: '3850000000001',
  brand: 'Dukat',
  name: 'Gouda 400 g',
  quantity: '400',
  unit: 'g',
  chains: [
    {
      chain: 'konzum',
      code: 'K1',
      name: 'Gouda Dukat 400g',
      brand: 'Dukat',
      category: 'Sir',
      unit: 'g',
      quantity: '400',
      min_price: '4.99',
      max_price: '5.49',
      avg_price: '5.12',
      price_date: '2026-11-27',
    },
    {
      chain: 'lidl',
      code: 'L1',
      name: 'Gouda',
      brand: null,
      category: null,
      unit: null,
      quantity: null,
      min_price: 0.29,
      max_price: '0.29',
      avg_price: '0.29',
      price_date: '2026-11-26',
    },
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function setup(responses: (Response | Error)[], opts: { apiKey?: string; now?: () => number } = {}) {
  const queue = [...responses];
  const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
    const next = queue.shift();
    if (!next) throw new Error('unexpected fetch');
    if (next instanceof Error) throw next;
    return next;
  });
  const client = new CijeneClient({
    baseUrl: 'https://api.example/',
    apiKey: 'apiKey' in opts ? opts.apiKey : 'secret-key',
    fetch: fetchMock as unknown as typeof fetch,
    now: opts.now,
  });
  const calledUrl = (i = 0) => new URL(String(fetchMock.mock.calls[i]![0]));
  return { client, fetchMock, calledUrl };
}

describe('CijeneClient', () => {
  it('sends the bearer token', async () => {
    const { client, fetchMock } = setup([json({ chains: ['konzum'] })]);
    await client.listChains();
    const init = fetchMock.mock.calls[0]![1]!;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret-key');
  });

  it('builds search query params', async () => {
    const { client, calledUrl } = setup([json({ products: [] })]);
    await client.searchProducts({ q: 'gouda sir', chains: ['konzum', 'lidl'], limit: 5 });
    const url = calledUrl();
    expect(url.origin + url.pathname).toBe('https://api.example/v1/products/');
    expect(url.searchParams.get('q')).toBe('gouda sir');
    expect(url.searchParams.get('chains')).toBe('konzum,lidl');
    expect(url.searchParams.get('limit')).toBe('5');
    expect(url.searchParams.get('fuzzy')).toBe('true');
  });

  it('omits chains when none are given', async () => {
    const { client, calledUrl } = setup([json(product)]);
    await client.getProduct('3850000000001', []);
    expect(calledUrl().pathname).toBe('/v1/products/3850000000001/');
    expect(calledUrl().searchParams.has('chains')).toBe(false);
  });

  it('maps prices to cents and camelCase', async () => {
    const { client } = setup([json({ products: [product] })]);
    const [p] = await client.searchProducts({ q: 'gouda' });
    expect(p).toMatchObject({ ean: '3850000000001', brand: 'Dukat', quantity: '400', unit: 'g' });
    expect(p!.chains[0]).toEqual({
      chain: 'konzum',
      name: 'Gouda Dukat 400g',
      brand: 'Dukat',
      category: 'Sir',
      quantity: '400',
      unit: 'g',
      minCents: 499,
      maxCents: 549,
      avgCents: 512,
      priceDate: '2026-11-27',
    });
    expect(p!.chains[1]!.minCents).toBe(29);
  });

  it('maps store prices', async () => {
    const { client, calledUrl } = setup([
      json({
        store_prices: [
          {
            chain: 'lidl',
            ean: '1',
            price_date: '2026-11-27',
            regular_price: '1.29',
            special_price: null,
            unit_price: '3.23',
            best_price_30: '1.19',
            anchor_price: null,
            available: true,
            store: { chain_id: 3, code: 'S1', address: 'Ilica 1', city: 'Zagreb', lat: 45.8, lon: 15.9 },
          },
        ],
      }),
    ]);
    const [sp] = await client.getStorePrices({ eans: ['1', '2'], chains: ['lidl'], city: 'Zagreb' });
    expect(calledUrl().searchParams.get('eans')).toBe('1,2');
    expect(calledUrl().searchParams.get('city')).toBe('Zagreb');
    expect(sp).toMatchObject({ regularCents: 129, specialCents: null, unitCents: 323, bestPrice30Cents: 119 });
    expect(sp!.store).toEqual({ code: 'S1', address: 'Ilica 1', city: 'Zagreb', lat: 45.8, lon: 15.9 });
  });

  it('caches responses for an hour', async () => {
    let now = 0;
    const { client, fetchMock } = setup([json({ chains: ['a'] }), json({ chains: ['b'] })], { now: () => now });
    expect(await client.listChains()).toEqual(['a']);
    now = 59 * 60 * 1000;
    expect(await client.listChains()).toEqual(['a']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    now = 61 * 60 * 1000;
    expect(await client.listChains()).toEqual(['b']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('caps the cache size', async () => {
    const responses = Array.from({ length: 600 }, () => json({ products: [] }));
    const { client, fetchMock } = setup([...responses, json({ products: [] })]);
    for (let i = 0; i < 600; i++) await client.searchProducts({ q: `item ${i}` });
    // The oldest entry was evicted, so it is fetched again.
    await client.searchProducts({ q: 'item 0' });
    expect(fetchMock).toHaveBeenCalledTimes(601);
  });

  it('returns null for an unknown barcode (and caches it)', async () => {
    const { client, fetchMock } = setup([json({ detail: 'Not found' }, 404)]);
    expect(await client.getProduct('000')).toBeNull();
    expect(await client.getProduct('000')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('treats 404 as an error outside product lookups', async () => {
    const { client } = setup([json({}, 404)]);
    await expect(client.listChains()).rejects.toBeInstanceOf(CijeneApiError);
  });

  it('retries once on 502/503/504', async () => {
    const { client, fetchMock } = setup([json({}, 503), json({ chains: ['konzum'] })]);
    expect(await client.listChains()).toEqual(['konzum']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('retries once on a network error', async () => {
    const { client, fetchMock } = setup([new TypeError('fetch failed'), json({ chains: ['x'] })]);
    expect(await client.listChains()).toEqual(['x']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gives up after one retry', async () => {
    const { client, fetchMock } = setup([json({}, 502), json({}, 502)]);
    await expect(client.listChains()).rejects.toMatchObject({ status: 502 });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const net = setup([new TypeError('down'), new TypeError('down')]);
    await expect(net.client.listChains()).rejects.toBeInstanceOf(CijeneApiError);
  });

  it('does not retry other errors', async () => {
    const { client, fetchMock } = setup([json({}, 500)]);
    await expect(client.listChains()).rejects.toMatchObject({ status: 500 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects responses with an unexpected shape', async () => {
    const { client } = setup([json({ products: [{ ean: 1 }] })]);
    await expect(client.searchProducts({ q: 'x' })).rejects.toThrow(/unexpected shape/);
  });

  it('rejects unparseable prices', async () => {
    const bad = { ...product, chains: [{ ...product.chains[0], min_price: 'free' }] };
    const { client } = setup([json(bad)]);
    await expect(client.getProduct('1')).rejects.toBeInstanceOf(CijeneApiError);
  });

  it('refuses to call the API without a key', async () => {
    const { client, fetchMock } = setup([], { apiKey: undefined });
    expect(client.isConfigured).toBe(false);
    await expect(client.listChains()).rejects.toBeInstanceOf(PriceLookupNotConfiguredError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
