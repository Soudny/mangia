import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateShoppingPlan } from './commands/create-shopping-plan/create-shopping-plan.handler.js';
import { SetItemAtHome } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { UpdateShoppingPlan } from './commands/update-shopping-plan/update-shopping-plan.handler.js';
import { PlanController } from './plan.controller.js';
import { GetStorePlans } from './queries/get-store-plans/get-store-plans.handler.js';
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

  it('reads suggestions for one menu', async () => {
    test.execute.query.mockResolvedValue({ dishes: [] });

    const response = await request(test.server).get('/plan/suggestions?menuId=5');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetSuggestions(TEST_USER.id, { menuId: 5 }));
  });

  it('suggests three dishes by default', async () => {
    test.execute.query.mockResolvedValue({ picks: [], toBuy: [] });

    await request(test.server).get('/plan/menu-suggestion');

    expect(test.execute.query).toHaveBeenCalledWith(new SuggestMenu(TEST_USER.id, { n: 3 }));
  });

  it('starts a shopping plan for dishes and portions', async () => {
    test.execute.command.mockResolvedValue({ id: 9 });

    const response = await request(test.server)
      .post('/shopping-plans')
      .send({ dishes: [{ dishId: 2, portions: '4' }] });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 9 });
    expect(test.execute.command).toHaveBeenCalledWith(new CreateShoppingPlan(TEST_USER.id, { dishes: [{ dishId: 2, portions: 4 }] }));
  });

  it('rejects a plan without dishes or with a dish twice', async () => {
    const empty = await request(test.server).post('/shopping-plans').send({ dishes: [] });
    const twice = await request(test.server)
      .post('/shopping-plans')
      .send({
        dishes: [
          { dishId: 2, portions: 1 },
          { dishId: 2, portions: 3 },
        ],
      });

    expect(empty.status).toBe(400);
    expect(twice.status).toBe(400);
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('changes a plan’s stores, refusing unknown chains', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const ok = await request(test.server)
      .patch('/shopping-plans/3')
      .send({ chains: ['lidl', 'lidl', 'konzum'] });
    const bad = await request(test.server)
      .patch('/shopping-plans/3')
      .send({ chains: ['nowhere'] });

    expect(ok.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new UpdateShoppingPlan(TEST_USER.id, 3, { chains: ['lidl', 'konzum'] }));
    expect(bad.status).toBe(400);
  });

  it('marks an item at home', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).put('/shopping-plans/3/items/7').send({ hasAtHome: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetItemAtHome(TEST_USER.id, 3, 7, true));
  });

  it('compares stores with default limits', async () => {
    test.execute.query.mockResolvedValue({ plans: [], toBuyCount: 0, unpriced: [], note: null });

    const response = await request(test.server).get('/shopping-plans/3/store-plans');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetStorePlans(TEST_USER.id, 3, { maxStores: 2, visitCostCents: 200 }));
  });
});
