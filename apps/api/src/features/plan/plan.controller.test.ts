import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { SetPantry } from './commands/set-pantry/set-pantry.handler.js';
import { PlanController } from './plan.controller.js';
import { GetShoppingPlan } from './queries/get-shopping-plan/get-shopping-plan.handler.js';
import { GetSuggestions } from './queries/get-suggestions/get-suggestions.handler.js';
import { SuggestMenu } from './queries/suggest-menu/suggest-menu.handler.js';

describe('PlanController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([PlanController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('replaces the pantry with 204 and no body', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server)
      .put('/pantry')
      .send({ ingredientIds: [3, 4], componentIds: [] });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetPantry(TEST_USER.id, { ingredientIds: [3, 4], componentIds: [] }));
  });

  it('rejects a pantry without component ids', async () => {
    const response = await request(test.server)
      .put('/pantry')
      .send({ ingredientIds: [3] });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('reads suggestions for one menu', async () => {
    test.execute.query.mockResolvedValue({ dishes: [], hints: [] });

    const response = await request(test.server).get('/plan/suggestions?menuId=5');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetSuggestions(TEST_USER.id, { menuId: 5 }));
  });

  it('suggests three dishes by default', async () => {
    test.execute.query.mockResolvedValue({ picks: [], toBuy: [] });

    await request(test.server).get('/plan/menu-suggestion');

    expect(test.execute.query).toHaveBeenCalledWith(new SuggestMenu(TEST_USER.id, { n: 3 }));
  });

  it('plans shopping from comma separated dish ids with defaults', async () => {
    test.execute.query.mockResolvedValue({});

    const response = await request(test.server).get('/plan/shopping?dishIds=1,2,2');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(
      new GetShoppingPlan(TEST_USER.id, { dishIds: [1, 2], maxStores: 2, visitCostCents: 200 }),
    );
  });

  it('rejects a shopping plan without dishes', async () => {
    const response = await request(test.server).get('/plan/shopping?maxStores=2');

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });
});
