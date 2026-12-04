import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NotFoundError, PricesNotSetUpError } from '../../shared/errors/app-error.js';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { PricesController } from './prices.controller.js';
import { GetProduct } from './queries/get-product/get-product.handler.js';
import { GetProductImages } from './queries/get-product-images/get-product-images.handler.js';
import { SearchProducts } from './queries/search-products/search-products.handler.js';

describe('PricesController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([PricesController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('reports the price status', async () => {
    test.execute.query.mockResolvedValue({ isConfigured: true, source: 'archive', asOf: '2026-11-30' });

    const response = await request(test.server).get('/prices/status');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ isConfigured: true, source: 'archive', asOf: '2026-11-30' });
  });

  it('searches with a trimmed query and the default limit', async () => {
    test.execute.query.mockResolvedValue([]);

    const response = await request(test.server).get('/prices/search').query({ q: ' gouda ' });

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new SearchProducts(TEST_USER.id, { q: 'gouda', also: [], limit: 20 }));
  });

  it('searches by other names too', async () => {
    test.execute.query.mockResolvedValue([]);

    const one = await request(test.server).get('/prices/search?q=kikiriki%20maslac&also=peanut%20butter');
    const two = await request(test.server).get('/prices/search?q=kikiriki&also=peanut&also=arašidi');

    expect([one.status, two.status]).toEqual([200, 200]);
    expect(test.execute.query).toHaveBeenCalledWith(
      new SearchProducts(TEST_USER.id, { q: 'kikiriki maslac', also: ['peanut butter'], limit: 20 }),
    );
    expect(test.execute.query).toHaveBeenCalledWith(
      new SearchProducts(TEST_USER.id, { q: 'kikiriki', also: ['peanut', 'arašidi'], limit: 20 }),
    );
  });

  it('looks up photos for distinct barcodes, refusing a bad one', async () => {
    test.execute.query.mockResolvedValue({ images: {} });

    const response = await request(test.server).get('/prices/images?eans=3850000000001,3850000000002,3850000000001');
    const bad = await request(test.server).get('/prices/images?eans=abc');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetProductImages(['3850000000001', '3850000000002']));
    expect(bad.status).toBe(400);
  });

  it('rejects a search that is too short', async () => {
    const response = await request(test.server).get('/prices/search').query({ q: 'g' });

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });

  it('answers 503 with prices_not_set_up when prices are not set up', async () => {
    test.execute.query.mockRejectedValue(new PricesNotSetUpError());

    const response = await request(test.server).get('/prices/search').query({ q: 'gouda' });

    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({ code: 'prices_not_set_up' });
  });

  it('looks a product up by barcode', async () => {
    test.execute.query.mockResolvedValue({ ean: '3856021300547', brand: null, name: 'Gouda', quantity: null, unit: null, chains: [] });

    const response = await request(test.server).get('/prices/products/3856021300547');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetProduct(TEST_USER.id, '3856021300547'));
  });

  it('answers 404 for an unknown barcode', async () => {
    test.execute.query.mockRejectedValue(new NotFoundError('Product'));

    const response = await request(test.server).get('/prices/products/3856021300547');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ code: 'not_found' });
  });

  it('rejects a barcode that is not digits', async () => {
    const response = await request(test.server).get('/prices/products/abc');

    expect(response.status).toBe(400);
  });
});
