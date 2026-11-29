import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import { AppModule } from './app.module.js';
import { AUTH, type Auth } from './auth/auth.js';
import { AppConfig } from './config.js';
import { runMigrations } from './db/migrate.js';

async function bootstrap(): Promise<void> {
  const config = AppConfig.load();
  if (config.migrateOnStart) {
    await runMigrations(config.env.DATABASE_URL);
    new Logger('Mangia').log('Database migrations are up to date');
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule.forRoot(config), { bodyParser: false });
  // Better Auth reads its own request bodies, so mount it before the JSON body parser.
  const auth = app.get<Auth>(AUTH);
  app.getHttpAdapter().getInstance().all('/api/auth/{*path}', toNodeHandler(auth));
  app.useBodyParser('json', { limit: '1mb' });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const trust = config.env.TRUST_PROXY;
  app.set('trust proxy', /^\d+$/.test(trust) ? Number(trust) : trust === 'true' ? true : trust === 'false' ? false : trust);
  await app.listen(config.env.PORT);
  new Logger('Mangia').log(`Listening on http://localhost:${config.env.PORT}`);
}

bootstrap().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
