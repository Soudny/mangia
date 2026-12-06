import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { DeleteReview } from './commands/delete-review/delete-review.handler.js';
import { LabController } from './lab.controller.js';
import { GetDishLab } from './queries/get-dish-lab/get-dish-lab.handler.js';

describe('LabController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([LabController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('reads the lab of one dish', async () => {
    test.execute.query.mockResolvedValue({ dishId: 4 });

    const response = await request(test.server).get('/lab/dishes/4');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetDishLab(TEST_USER.id, 4));
  });

  it('deletes a review', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).delete('/lab/reviews/6');

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new DeleteReview(TEST_USER.id, 6));
  });

  it('refuses the old cook log routes', async () => {
    const response = await request(test.server).get('/lab/cook-logs');

    expect(response.status).toBe(404);
  });
});
