import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { SetPreferredChains } from './commands/set-preferred-chains/set-preferred-chains.handler.js';
import { GetPreferredChains } from './queries/get-preferred-chains/get-preferred-chains.handler.js';
import { StoresController } from './stores.controller.js';

describe('StoresController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([StoresController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it("returns the user's chains", async () => {
    const details = { chains: [], selected: [], effective: ['konzum'], isUsingAll: true };
    test.execute.query.mockResolvedValue(details);

    const response = await request(test.server).get('/stores/chains');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(details);
    expect(test.execute.query).toHaveBeenCalledWith(new GetPreferredChains(TEST_USER.id));
  });

  it('saves the picked chains once each with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server)
      .put('/stores/chains')
      .send({ chains: ['lidl', 'konzum', 'lidl'] });

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetPreferredChains(TEST_USER.id, { chains: ['lidl', 'konzum'] }));
  });

  it('rejects an unknown chain', async () => {
    const response = await request(test.server)
      .put('/stores/chains')
      .send({ chains: ['nowhere'] });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
    expect(test.execute.command).not.toHaveBeenCalled();
  });
});
