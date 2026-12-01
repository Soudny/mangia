import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Global, Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AuthModule } from './auth/auth.module.js';
import { CookbookModule } from './cookbook/cookbook.module.js';
import { AllErrorsFilter } from './common/error.filter.js';
import { AppConfig } from './config.js';
import { DbModule } from './db/db.module.js';
import { LabModule } from './lab/lab.module.js';
import { MenusModule } from './menus/menus.module.js';
import { PlanModule } from './plan/plan.module.js';
import { HealthModule } from './health/health.module.js';
import { PricesModule } from './prices/prices.module.js';

/** dist/server/app.module.js -> dist/client */
export const CLIENT_DIR = join(import.meta.dirname, '..', 'client');

@Global()
@Module({})
class ConfigModule {
  static forRoot(config: AppConfig): DynamicModule {
    return { module: ConfigModule, providers: [{ provide: AppConfig, useValue: config }], exports: [AppConfig] };
  }
}

@Module({})
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    // The built client is served by this same process when it exists (production builds).
    const staticClient = existsSync(join(CLIENT_DIR, 'index.html'))
      ? [ServeStaticModule.forRoot({ rootPath: CLIENT_DIR, exclude: ['/api/{*path}'] })]
      : [];
    return {
      module: AppModule,
      imports: [ConfigModule.forRoot(config), CqrsModule.forRoot(), DbModule, AuthModule, HealthModule, PricesModule.forRoot(config), CookbookModule, LabModule, MenusModule, PlanModule, ...staticClient],
      providers: [{ provide: APP_FILTER, useClass: AllErrorsFilter }],
    };
  }
}
