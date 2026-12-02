import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { SetOrderStatus } from './commands/set-order-status/set-order-status.handler.js';
import { OrdersController } from './orders.controller.js';
import { CountNewOrders } from './queries/count-new-orders/count-new-orders.handler.js';
import { ListOrders } from './queries/list-orders/list-orders.handler.js';

describe('OrdersController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([OrdersController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('lists orders filtered by status', async () => {
    test.execute.query.mockResolvedValue([]);

    const response = await request(test.server).get('/orders?status=new');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new ListOrders(TEST_USER.id, { status: 'new' }));
  });

  it('rejects an unknown status filter', async () => {
    const response = await request(test.server).get('/orders?status=lost');

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });

  it('counts new orders', async () => {
    test.execute.query.mockResolvedValue({ new: 2 });

    const response = await request(test.server).get('/orders/count');

    expect(response.body).toEqual({ new: 2 });
    expect(test.execute.query).toHaveBeenCalledWith(new CountNewOrders(TEST_USER.id));
  });

  it('sets the status with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).patch('/orders/5').send({ status: 'done' });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetOrderStatus(TEST_USER.id, 5, 'done'));
  });
});
