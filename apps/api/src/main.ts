import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import { MAX_UPLOAD_BYTES, UPLOAD_IMAGE_TYPES } from '@mangia/contracts/images';
import { AppModule } from './app/app.module.js';
import { AUTH, type Auth } from './shared/auth/create-auth.js';
import { AppConfig } from './shared/config/app-config.js';
import { runMigrations } from './shared/db/migrate.js';
import { clientIpMiddleware } from './shared/http/client-ip.js';
import { requestLangMiddleware } from './shared/http/request-lang.js';

const logger = new Logger('Mangia');

async function bootstrap(): Promise<void> {
  const config = AppConfig.load();
  if (config.shouldMigrateOnStart) {
    await runMigrations(config.env.DATABASE_URL);
    logger.log('Database migrations are up to date');
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule.forRoot(config), { bodyParser: false });
  app.use(clientIpMiddleware(config.clientIpHeader));
  app.use(requestLangMiddleware());
  app
    .getHttpAdapter()
    .getInstance()
    .all('/api/auth/{*path}', toNodeHandler(app.get<Auth>(AUTH)));
  app.useBodyParser('json', { limit: '1mb' });
  // Photo uploads are sent as the bare image.
  app.useBodyParser('raw', { type: [...UPLOAD_IMAGE_TYPES], limit: MAX_UPLOAD_BYTES });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  app.set('trust proxy', config.trustProxy);
  await app.listen(config.env.PORT);
  logger.log(`Listening on http://localhost:${String(config.env.PORT)}`);
}

bootstrap().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
