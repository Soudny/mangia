import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateMenu } from './commands/create-menu/create-menu.handler.js';
import { RegenerateMenuLink } from './commands/regenerate-menu-link/regenerate-menu-link.handler.js';
import { SaveMenuLayout } from './commands/save-menu-layout/save-menu-layout.handler.js';
import { MenusController } from './menus.controller.js';

describe('MenusController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([MenusController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('creates a menu and returns its id', async () => {
    test.execute.command.mockResolvedValue({ id: 3 });

    const response = await request(test.server).post('/menus').send({ name: ' Sunday lunch ', description: ' ' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 3 });
    expect(test.execute.command).toHaveBeenCalledWith(new CreateMenu(TEST_USER.id, { name: 'Sunday lunch', description: null }));
  });

  it('rejects a layout with the same dish twice', async () => {
    const response = await request(test.server)
      .put('/menus/3/layout')
      .send({ sections: [{ name: 'Starters', dishIds: [1] }], unsectioned: [1] });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('saves a layout with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);
    const layout = { sections: [{ id: 2, name: 'Starters', dishIds: [1] }], unsectioned: [] };

    const response = await request(test.server).put('/menus/3/layout').send(layout);

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SaveMenuLayout(TEST_USER.id, 3, layout));
  });

  it('makes a new link with 204 and no body', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).post('/menus/3/new-link');

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(test.execute.command).toHaveBeenCalledWith(new RegenerateMenuLink(TEST_USER.id, 3));
  });
});
