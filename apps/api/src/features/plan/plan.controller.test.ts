import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateCookingPlan } from './commands/create-cooking-plan/create-cooking-plan.handler.js';
import { SaveDishReview } from './commands/save-dish-review/save-dish-review.handler.js';
import { SetComponentFrozen } from './commands/set-component-frozen/set-component-frozen.handler.js';
import { SetItemAtHome } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { SetTaskDone } from './commands/set-task-done/set-task-done.handler.js';
import { UpdateCookingPlan } from './commands/update-cooking-plan/update-cooking-plan.handler.js';
import { PlanController } from './plan.controller.js';
import { GetPlanReviews } from './queries/get-plan-reviews/get-plan-reviews.handler.js';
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

  it('starts a cooking plan for dishes and portions', async () => {
    test.execute.command.mockResolvedValue({ id: 9 });

    const response = await request(test.server)
      .post('/cooking-plans')
      .send({ dishes: [{ dishId: 2, portions: '4' }] });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 9 });
    expect(test.execute.command).toHaveBeenCalledWith(
      new CreateCookingPlan(TEST_USER.id, { dishes: [{ dishId: 2, portions: 4, versionId: null }] }),
    );
  });

  it('rejects a plan without dishes or with a dish twice', async () => {
    const empty = await request(test.server).post('/cooking-plans').send({ dishes: [] });
    const twice = await request(test.server)
      .post('/cooking-plans')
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
      .patch('/cooking-plans/3')
      .send({ chains: ['lidl', 'lidl', 'konzum'] });
    const bad = await request(test.server)
      .patch('/cooking-plans/3')
      .send({ chains: ['nowhere'] });

    expect(ok.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new UpdateCookingPlan(TEST_USER.id, 3, { chains: ['lidl', 'konzum'] }));
    expect(bad.status).toBe(400);
  });

  it('archives a plan', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).patch('/cooking-plans/3').send({ isArchived: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new UpdateCookingPlan(TEST_USER.id, 3, { isArchived: true }));
  });

  it('marks an item at home', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).put('/cooking-plans/3/items/7').send({ hasAtHome: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetItemAtHome(TEST_USER.id, 3, 7, true));
  });

  it('marks a component as premade and frozen', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).put('/cooking-plans/3/frozen/20').send({ isFrozen: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetComponentFrozen(TEST_USER.id, 3, 20, true));
  });

  it('ticks a timeline task off, refusing a malformed key', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).put('/cooking-plans/3/tasks/20:1').send({ isDone: true });
    const bad = await request(test.server).put('/cooking-plans/3/tasks/DROP%20TABLE').send({ isDone: true });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetTaskDone(TEST_USER.id, 3, '20:1', true));
    expect(bad.status).toBe(400);
  });

  it('reads a plan’s reviews', async () => {
    test.execute.query.mockResolvedValue({ dishes: [] });

    const response = await request(test.server).get('/cooking-plans/3/reviews');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetPlanReviews(TEST_USER.id, 3));
  });

  it('saves a dish’s review, refusing a rating off the quarter stars', async () => {
    test.execute.command.mockResolvedValue(undefined);
    const products = [{ ingredientId: 7, ean: '3850000000001', label: 'Mutti', verdict: 'avoid' as const }];

    const ok = await request(test.server).put('/cooking-plans/3/reviews/2').send({ rating: 4.25, notes: ' Tasty ', products });
    const bad = await request(test.server).put('/cooking-plans/3/reviews/2').send({ rating: 4.3, products: [] });

    expect(ok.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SaveDishReview(TEST_USER.id, 3, 2, { rating: 4.25, notes: 'Tasty', products }));
    expect(bad.status).toBe(400);
  });

  it('compares stores with default limits', async () => {
    test.execute.query.mockResolvedValue({ plans: [], toBuyCount: 0, unpriced: [], note: null });

    const response = await request(test.server).get('/cooking-plans/3/store-plans');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetStorePlans(TEST_USER.id, 3, { maxStores: 2, visitCostCents: 200 }));
  });
});
