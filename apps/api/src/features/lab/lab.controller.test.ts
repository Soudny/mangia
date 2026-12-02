import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { CreateMatchup } from './commands/create-matchup/create-matchup.handler.js';
import { DeleteCookLog } from './commands/delete-cook-log/delete-cook-log.handler.js';
import { LabController } from './lab.controller.js';
import { GetDishLab } from './queries/get-dish-lab/get-dish-lab.handler.js';
import { ListCookLogs } from './queries/list-cook-logs/list-cook-logs.handler.js';

describe('LabController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([LabController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('lists cook logs with a default limit', async () => {
    test.execute.query.mockResolvedValue([]);

    const response = await request(test.server).get('/lab/cook-logs');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new ListCookLogs(TEST_USER.id, 30));
  });

  it('rejects a limit above the maximum', async () => {
    const response = await request(test.server).get('/lab/cook-logs?limit=500');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'invalid_input' });
  });

  it('reads the lab of one dish', async () => {
    test.execute.query.mockResolvedValue({ dishId: 4 });

    const response = await request(test.server).get('/lab/dishes/4');

    expect(response.status).toBe(200);
    expect(test.execute.query).toHaveBeenCalledWith(new GetDishLab(TEST_USER.id, 4));
  });

  it('creates a matchup and returns its id', async () => {
    test.execute.command.mockResolvedValue({ id: 8 });

    const response = await request(test.server)
      .post('/lab/matchups')
      .send({ cookLogAId: 1, cookLogBId: 2, winner: 'draw', criteria: ['taste', 'taste'] });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 8 });
    expect(test.execute.command).toHaveBeenCalledWith(
      new CreateMatchup(TEST_USER.id, { cookLogAId: 1, cookLogBId: 2, winner: 'draw', criteria: ['taste'], notes: null }),
    );
  });

  it('rejects a matchup of a cook against itself', async () => {
    const response = await request(test.server).post('/lab/matchups').send({ cookLogAId: 1, cookLogBId: 1, winner: 'a' });

    expect(response.status).toBe(400);
    expect(test.execute.command).not.toHaveBeenCalled();
  });

  it('deletes a cook log with 204', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const response = await request(test.server).delete('/lab/cook-logs/3');

    expect(response.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new DeleteCookLog(TEST_USER.id, 3));
  });
});
