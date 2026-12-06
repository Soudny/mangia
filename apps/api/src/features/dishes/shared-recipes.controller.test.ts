import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { SaveSharedRecipe } from './commands/save-shared-recipe/save-shared-recipe.handler.js';
import { GetSharedRecipe } from './queries/get-shared-recipe/get-shared-recipe.handler.js';
import { SharedRecipesController } from './shared-recipes.controller.js';

const SLUG = 'abcdefghjk';

describe('SharedRecipesController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([SharedRecipesController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('reads a shared recipe by slug, for the reader who is signed in', async () => {
    test.execute.query.mockResolvedValue({});

    const response = await request(test.server).get(`/shared-recipes/${SLUG}`);

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetSharedRecipe(SLUG, TEST_USER.id));
  });

  it('rejects a malformed slug', async () => {
    const response = await request(test.server).get('/shared-recipes/not-a-slug');

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });

  it('saves a shared recipe to the reader’s cookbook', async () => {
    test.execute.command.mockResolvedValue({ id: 12 });

    const response = await request(test.server).post(`/shared-recipes/${SLUG}/save`);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 12 });
    expect(test.execute.command).toHaveBeenCalledWith(new SaveSharedRecipe(TEST_USER.id, SLUG));
  });
});
