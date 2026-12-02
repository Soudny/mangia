import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppConfig } from '../config/app-config.js';
import { DB, type Db } from '../db/db.module.js';
import { AUTH, createAuth } from './create-auth.js';
import { LogMailer, Mailer } from './mailer.js';
import { SessionGuard } from './session.guard.js';

@Global()
@Module({
  providers: [
    { provide: Mailer, useClass: LogMailer },
    {
      provide: AUTH,
      inject: [AppConfig, DB, Mailer],
      useFactory: (config: AppConfig, db: Db, mailer: Mailer) => createAuth(config, db, mailer),
    },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [AUTH],
})
export class SessionModule {}
