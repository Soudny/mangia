import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IS_PUBLIC } from '../../shared/http/public.decorator.js';
import { createRouteTestApp, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { HealthController } from './health.controller.js';
import { GetHealth } from './queries/get-health/get-health.handler.js';

describe('HealthController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([HealthController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('reports a healthy service', async () => {
    test.execute.query.mockResolvedValue({ isOk: true, database: 'up' });

    const response = await request(test.server).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ isOk: true, database: 'up' });
    expect(test.execute.query).toHaveBeenCalledWith(new GetHealth());
  });

  it('still answers 200 when the database is down', async () => {
    test.execute.query.mockResolvedValue({ isOk: false, database: 'down' });

    const response = await request(test.server).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ isOk: false, database: 'down' });
  });

  it('is public', () => {
    expect(new Reflector().get<boolean | undefined>(IS_PUBLIC, HealthController)).toBe(true);
  });
});
