import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TooManyRequestsError } from '../../shared/errors/app-error.js';
import { createRouteTestApp, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { PlaceGuestOrder } from './commands/place-guest-order/place-guest-order.handler.js';
import { PublicMenusController } from './public-menus.controller.js';
import { GetPublicMenu } from './queries/get-public-menu/get-public-menu.handler.js';

const SLUG = 'abcdefghjk';

describe('PublicMenusController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([PublicMenusController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('reads a public menu by slug', async () => {
    test.execute.query.mockResolvedValue({ name: 'Lunch', description: null, sections: [], unsectioned: [] });

    const response = await request(test.server).get(`/public/menus/${SLUG}`);

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetPublicMenu(SLUG));
  });

  it('rejects a malformed slug', async () => {
    const response = await request(test.server).get('/public/menus/not-a-slug');

    expect(response.status).toBe(400);
    expect(test.execute.query).not.toHaveBeenCalled();
  });

  it('places an order with 204 and the client address', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server)
      .post(`/public/menus/${SLUG}/orders`)
      .send({ guestName: ' Ana ', dishIds: [2, 2, 1] });

    expect(response.status).toBe(204);
    const [command] = test.execute.command.mock.calls[0] as [PlaceGuestOrder];
    expect(command).toBeInstanceOf(PlaceGuestOrder);
    expect(command.slug).toBe(SLUG);
    expect(command.ip).toMatch(/\S/);
    expect(command.order).toEqual({ guestName: 'Ana', note: null, dishIds: [2, 1] });
  });

  it('turns the throttle into a 429 with a too_many_orders code', async () => {
    test.execute.command.mockRejectedValue(new TooManyRequestsError('too_many_orders', 'Too many orders'));

    const response = await request(test.server)
      .post(`/public/menus/${SLUG}/orders`)
      .send({ guestName: 'Ana', dishIds: [1] });

    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ code: 'too_many_orders' });
  });
});
