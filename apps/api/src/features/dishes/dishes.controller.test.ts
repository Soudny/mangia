import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateDish } from './commands/create-dish/create-dish.handler.js';
import { DishesController } from './dishes.controller.js';
import { ListDishes } from './queries/list-dishes/list-dishes.handler.js';
import { ReadRecipeSource } from './queries/read-recipe-source/read-recipe-source.handler.js';

describe('DishesController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([DishesController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('lists dishes of one kind', async () => {
    test.execute.query.mockResolvedValue([]);

    const response = await request(test.server).get('/dishes?kind=component');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new ListDishes(TEST_USER.id, 'component'));
  });

  it('rejects an unknown kind', async () => {
    const response = await request(test.server).get('/dishes?kind=dessert');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
  });

  it('creates a dish with defaults and returns its id', async () => {
    test.execute.command.mockResolvedValue({ id: 4 });

    const response = await request(test.server).post('/dishes').send({ name: ' Lasagne ' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 4 });
    expect(test.execute.command).toHaveBeenCalledWith(
      new CreateDish(TEST_USER.id, { name: 'Lasagne', description: null, kind: 'dish', versionName: 'Original', lines: [] }),
    );
  });

  it('reads a recipe from a link', async () => {
    const draft = { name: 'Pancakes', description: null, servings: 4, instructions: '1. Fry.', ingredients: [] };
    test.execute.query.mockResolvedValue(draft);

    const response = await request(test.server).post('/dishes/read-source').send({ kind: 'url', url: ' https://example.com/p ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(draft);
    expect(test.execute.query).toHaveBeenCalledWith(new ReadRecipeSource(TEST_USER.id, { kind: 'url', url: 'https://example.com/p' }));
  });

  it('rejects a link that is not http(s)', async () => {
    const response = await request(test.server).post('/dishes/read-source').send({ kind: 'url', url: 'file:///etc/passwd' });

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });

  it('rejects pasted text that is too short to be a recipe', async () => {
    const response = await request(test.server).post('/dishes/read-source').send({ kind: 'text', text: 'pasta' });

    expect(response.status).toBe(400);
  });

  it('deletes with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).delete('/dishes/4');

    expect(response.status).toBe(204);
  });
});
