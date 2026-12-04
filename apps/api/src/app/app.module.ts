import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AuthModule } from '../features/auth/auth.module.js';
import { DishesModule } from '../features/dishes/dishes.module.js';
import { HealthModule } from '../features/health/health.module.js';
import { ImagesModule } from '../features/images/images.module.js';
import { IngredientsModule } from '../features/ingredients/ingredients.module.js';
import { LabModule } from '../features/lab/lab.module.js';
import { MenusModule } from '../features/menus/menus.module.js';
import { PlanModule } from '../features/plan/plan.module.js';
import { PricesModule } from '../features/prices/prices.module.js';
import { SessionModule } from '../shared/auth/session.module.js';
import type { AppConfig } from '../shared/config/app-config.js';
import { ConfigModule } from '../shared/config/config.module.js';
import { DbModule } from '../shared/db/db.module.js';
import { ErrorFilter } from '../shared/errors/error.filter.js';
import { PriceSourceModule } from '../shared/price-source/price-source.module.js';
import { SharedModule } from '../shared/shared.module.js';

export const CLIENT_DIR = join(import.meta.dirname, '..', '..', '..', 'web', 'dist');

const staticClient = () =>
  existsSync(join(CLIENT_DIR, 'index.html')) ? [ServeStaticModule.forRoot({ rootPath: CLIENT_DIR, exclude: ['/api/{*path}'] })] : [];

@Module({})
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.forRoot(config),
        CqrsModule.forRoot(),
        DbModule,
        SessionModule,
        SharedModule,
        PriceSourceModule.forRoot(config),
        AuthModule,
        HealthModule,
        ImagesModule,
        IngredientsModule,
        DishesModule,
        LabModule,
        MenusModule,
        PlanModule,
        PricesModule.forRoot(config),
        ...staticClient(),
      ],
      providers: [{ provide: APP_FILTER, useClass: ErrorFilter }],
    };
  }
}
