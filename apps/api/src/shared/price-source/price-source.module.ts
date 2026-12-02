import { Global, Module, type DynamicModule, type Provider } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { ArchivePriceSource } from './archive-price-source.js';
import { ChainListCheck } from './chain-list-check.js';
import { CijeneClient } from './cijene.client.js';
import { PriceSource } from './price-source.js';

const cijeneClient: Provider = {
  provide: CijeneClient,
  inject: [AppConfig],
  useFactory: (config: AppConfig) => new CijeneClient({ baseUrl: config.env.CIJENE_API_URL, apiKey: config.env.CIJENE_API_KEY }),
};

const apiSource: Provider[] = [cijeneClient, ChainListCheck, { provide: PriceSource, useExisting: CijeneClient }];
const archiveSource: Provider[] = [ArchivePriceSource, { provide: PriceSource, useExisting: ArchivePriceSource }];

@Global()
@Module({})
export class PriceSourceModule {
  static forRoot(config: AppConfig): DynamicModule {
    const providers = config.priceSource === 'api' ? apiSource : archiveSource;
    return { module: PriceSourceModule, providers, exports: [PriceSource, ...(config.priceSource === 'api' ? [] : [ArchivePriceSource])] };
  }
}
