import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateIngredient } from './commands/create-ingredient/create-ingredient.handler.js';
import { SetIngredientProducts } from './commands/set-ingredient-products/set-ingredient-products.handler.js';
import { UpdateIngredient } from './commands/update-ingredient/update-ingredient.handler.js';
import { IngredientsController } from './ingredients.controller.js';

describe('IngredientsController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([IngredientsController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('creates an ingredient and returns its id', async () => {
    test.execute.command.mockResolvedValue({ id: 7 });

    const response = await request(test.server).post('/ingredients').send({ name: ' Gouda ' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 7 });
    expect(test.execute.command).toHaveBeenCalledWith(new CreateIngredient(TEST_USER.id, { name: 'Gouda', isStaple: false }));
  });

  it('rejects an empty name with an invalid_input code', async () => {
    const response = await request(test.server)
      .post('/ingredients')
      .send({ name: ' '.repeat(3) });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('rejects an id that is not a number', async () => {
    const response = await request(test.server).patch('/ingredients/abc').send({ isStaple: true });

    expect(response.status).toBe(400);
  });

  it('takes a category of the store, and only a known one', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const moved = await request(test.server).patch('/ingredients/3').send({ category: 'dairy' });
    const unknown = await request(test.server).patch('/ingredients/3').send({ category: 'garden' });

    expect(moved.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new UpdateIngredient(TEST_USER.id, 3, { category: 'dairy' }));
    expect(unknown.status).toBe(400);
  });

  it('updates with 204 and no body', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).patch('/ingredients/3').send({ isStaple: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new UpdateIngredient(TEST_USER.id, 3, { isStaple: true }));
  });

  it('links products, the preferred one first', async () => {
    const products = [
      { ean: '3850102100015', label: 'Dukat Gouda 400 g' },
      { ean: '4056489012345', label: 'Pilos Edam 400 g' },
    ];

    const response = await request(test.server).put('/ingredients/3/products').send({ products });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetIngredientProducts(TEST_USER.id, 3, products));
  });

  it('rejects the same product linked twice', async () => {
    const product = { ean: '3850102100015', label: 'Dukat Gouda 400 g' };

    const response = await request(test.server)
      .put('/ingredients/3/products')
      .send({ products: [product, product] });

    expect(response.status).toBe(400);
    expect(test.execute.command).not.toHaveBeenCalled();
  });
});
