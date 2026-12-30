import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateVariation } from './commands/create-variation/create-variation.handler.js';
import { SaveVersionLines } from './commands/save-version-lines/save-version-lines.handler.js';
import { SetMainVersion } from './commands/set-main-version/set-main-version.handler.js';
import { VersionsController } from './versions.controller.js';

describe('VersionsController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([VersionsController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('saves lines with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);
    const line = { kind: 'item', ref: { type: 'ingredient', id: 1 }, quantity: '2', unit: 'g' };

    const response = await request(test.server)
      .put('/versions/5/lines')
      .send({ lines: [line] });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(
      new SaveVersionLines(TEST_USER.id, 5, [{ kind: 'item', ref: { type: 'ingredient', id: 1 }, quantity: 2, unit: 'g', note: null }]),
    );
  });

  it('rejects duplicate choice names', async () => {
    const slot = { kind: 'slot', slotName: 'Cheese', options: [{ ref: { type: 'ingredient', id: 1 }, tier: 'best' }] };

    const response = await request(test.server)
      .put('/versions/5/lines')
      .send({ lines: [slot, { ...slot, slotName: 'cheese' }] });

    expect(response.status).toBe(400);
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('creates a variation and returns its id', async () => {
    test.execute.command.mockResolvedValue({ id: 8 });

    const response = await request(test.server).post('/versions/5/variations').send({});

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 8 });
    expect(test.execute.command).toHaveBeenCalledWith(new CreateVariation(TEST_USER.id, 5, {}));
  });

  it('creates a variation that buys components instead of making them', async () => {
    test.execute.command.mockResolvedValue({ id: 8 });

    const response = await request(test.server)
      .post('/versions/5/variations')
      .send({ name: 'Store-bought bread', storeBoughtFor: [7, 7] });

    expect(response.status).toBe(201);
    expect(test.execute.command).toHaveBeenCalledWith(
      new CreateVariation(TEST_USER.id, 5, { name: 'Store-bought bread', storeBoughtFor: [7] }),
    );
  });

  it('makes a version the main one with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).post('/versions/5/main');

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetMainVersion(TEST_USER.id, 5));
  });
});
