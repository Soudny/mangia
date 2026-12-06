import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IS_PUBLIC } from '../../shared/http/public.decorator.js';
import { createRouteTestApp, TEST_USER, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { AuthController } from './auth.controller.js';
import { SetUserLang } from './commands/set-user-lang/set-user-lang.handler.js';
import { GetAuthConfig } from './queries/get-auth-config/get-auth-config.handler.js';
import { GetMe } from './queries/get-me/get-me.handler.js';

describe('AuthController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([AuthController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('returns the auth config', async () => {
    test.execute.query.mockResolvedValue({ isGoogleEnabled: true });

    const response = await request(test.server).get('/auth-config');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ isGoogleEnabled: true });
    expect(test.execute.query).toHaveBeenCalledWith(new GetAuthConfig());
  });

  it('returns the signed-in user', async () => {
    test.execute.query.mockResolvedValue(TEST_USER);

    const response = await request(test.server).get('/me');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(TEST_USER);
    expect(test.execute.query).toHaveBeenCalledWith(new GetMe(TEST_USER));
  });

  it('lets anyone read the auth config but not who is signed in', () => {
    const reflector = new Reflector();
    expect(reflector.get<boolean | undefined>(IS_PUBLIC, AuthController.prototype.authConfig)).toBe(true);
    expect(reflector.get<boolean | undefined>(IS_PUBLIC, AuthController.prototype.me)).toBeUndefined();
  });

  it('saves the cook’s language, refusing one the app does not have', async () => {
    test.execute.command.mockResolvedValue(undefined);

    const ok = await request(test.server).put('/me/lang').send({ lang: 'en' });
    const bad = await request(test.server).put('/me/lang').send({ lang: 'de' });

    expect(ok.status).toBe(204);
    expect(test.execute.command).toHaveBeenCalledWith(new SetUserLang(TEST_USER.id, 'en'));
    expect(bad.status).toBe(400);
  });
});
