import type { INestApplication, Type } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import type { NextFunction, Request, Response } from 'express';
import type { App } from 'supertest/types.js';
import { vi, type Mock } from 'vitest';
import type { SessionUser } from '../auth/session-user.js';
import { ErrorFilter } from '../errors/error.filter.js';

export const TEST_USER: SessionUser = { id: 'user-1', email: 'cook@example.com', name: 'Cook' };

export type RouteTestApp = {
  app: INestApplication;
  server: App;
  execute: { command: Mock; query: Mock };
};

export async function createRouteTestApp(controllers: Type[]): Promise<RouteTestApp> {
  const execute = { command: vi.fn(), query: vi.fn() };
  const moduleRef = await Test.createTestingModule({
    controllers,
    providers: [
      { provide: CommandBus, useValue: { execute: execute.command } },
      { provide: QueryBus, useValue: { execute: execute.query } },
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  app.use((request: Request & { user?: SessionUser }, _response: Response, next: NextFunction) => {
    request.user = TEST_USER;
    next();
  });
  app.useGlobalFilters(new ErrorFilter());
  await app.init();
  return { app, server: app.getHttpServer() as App, execute };
}
