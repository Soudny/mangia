import { Controller, Get, Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { QueryBus } from '@nestjs/cqrs';
import { AppConfig } from '../config.js';
import { DB, type Db } from '../db/db.module.js';
import { AUTH, createAuth } from './auth.js';
import { GetAuthConfigHandler, GetAuthConfigQuery, GetMeHandler, GetMeQuery } from './auth.queries.js';
import { LogMailer, Mailer } from './mailer.js';
import { CurrentUser, Public, type SessionUser } from './session.js';
import { SessionGuard } from './session.guard.js';

@Controller()
export class AuthController {
  constructor(private readonly queryBus: QueryBus) {}

  @Public()
  @Get('auth-config')
  authConfig() {
    return this.queryBus.execute(new GetAuthConfigQuery());
  }

  @Get('me')
  me(@CurrentUser() user: SessionUser) {
    return this.queryBus.execute(new GetMeQuery(user));
  }
}

@Global()
@Module({
  controllers: [AuthController],
  providers: [
    { provide: Mailer, useClass: LogMailer },
    {
      provide: AUTH,
      inject: [AppConfig, DB, Mailer],
      useFactory: (config: AppConfig, db: Db, mailer: Mailer) => createAuth(config, db, mailer),
    },
    { provide: APP_GUARD, useClass: SessionGuard },
    GetAuthConfigHandler,
    GetMeHandler,
  ],
  exports: [AUTH],
})
export class AuthModule {}
