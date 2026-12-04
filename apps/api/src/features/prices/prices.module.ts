import { Module, type DynamicModule, type Provider } from '@nestjs/common';
import type { AppConfig } from '../../shared/config/app-config.js';
import { SetPreferredChainsHandler } from './commands/set-preferred-chains/set-preferred-chains.handler.js';
import { OpenFoodFactsImages } from './images/open-food-facts-images.js';
import { ProductImageSource } from './images/product-image-source.js';
import { ArchiveImportReminder } from './import/archive-import-reminder.js';
import { ArchiveImportWorker } from './import/archive-import.worker.js';
import { PricesController } from './prices.controller.js';
import { PricesRepository } from './prices.repository.js';
import { GetPreferredChainsHandler } from './queries/get-preferred-chains/get-preferred-chains.handler.js';
import { GetPriceStatusHandler } from './queries/get-price-status/get-price-status.handler.js';
import { GetProductHandler } from './queries/get-product/get-product.handler.js';
import { GetProductImagesHandler } from './queries/get-product-images/get-product-images.handler.js';
import { SearchProductsHandler } from './queries/search-products/search-products.handler.js';
import { StoresController } from './stores.controller.js';

function archiveImportProviders(config: AppConfig): Provider[] {
  if (config.priceSource !== 'archive') return [];
  return config.priceImportIntervalHours > 0 ? [ArchiveImportWorker] : [ArchiveImportReminder];
}

@Module({})
export class PricesModule {
  static forRoot(config: AppConfig): DynamicModule {
    return {
      module: PricesModule,
      controllers: [StoresController, PricesController],
      providers: [
        PricesRepository,
        SetPreferredChainsHandler,
        GetPreferredChainsHandler,
        GetPriceStatusHandler,
        SearchProductsHandler,
        GetProductHandler,
        GetProductImagesHandler,
        { provide: ProductImageSource, useFactory: () => new OpenFoodFactsImages() },
        ...archiveImportProviders(config),
      ],
    };
  }
}
