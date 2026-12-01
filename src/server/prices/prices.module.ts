import { Body, Controller, Get, Module, type DynamicModule, type Provider, NotFoundException, Param, Put, Query as QueryParams } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CHAINS } from '../../shared/chains.js';
import { eanSchema, productSearchSchema, setPreferredChainsSchema } from '../../shared/prices.js';
import { UserId } from '../auth/session.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { AppConfig } from '../config.js';
import { ArchivePriceSource } from './archive/archive-price-source.js';
import { ArchiveImportWorker } from './archive/archive-worker.js';
import { ChainListCheck } from './chain-check.js';
import { CijeneClient } from './cijene.client.js';
import { PriceSource } from './price-source.js';
import { PreferredChainsRepo } from './preferred-chains.repo.js';
import { SetPreferredChainsCommand, SetPreferredChainsHandler } from './prices.commands.js';
import {
  GetPreferredChainsHandler,
  GetPreferredChainsQuery,
  GetPriceStatusHandler,
  GetPriceStatusQuery,
  GetProductHandler,
  GetProductQuery,
  SearchProductsHandler,
  SearchProductsQuery,
} from './prices.queries.js';

@Controller('stores')
export class StoresController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('chains')
  async chains(@UserId() userId: string) {
    const preferred = await this.queryBus.execute(new GetPreferredChainsQuery(userId));
    return { chains: CHAINS, ...preferred };
  }

  @Put('chains')
  async setChains(@UserId() userId: string, @Body(new ZodPipe(setPreferredChainsSchema)) body: { chains: string[] }) {
    const preferred = await this.commandBus.execute(new SetPreferredChainsCommand(userId, body.chains));
    return { chains: CHAINS, ...preferred };
  }
}

@Controller('prices')
export class PricesController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('status')
  status() {
    return this.queryBus.execute(new GetPriceStatusQuery());
  }

  @Get('search')
  search(@UserId() userId: string, @QueryParams(new ZodPipe(productSearchSchema)) query: { q: string; limit: number }) {
    return this.queryBus.execute(new SearchProductsQuery(userId, query.q, query.limit));
  }

  @Get('products/:ean')
  async product(@UserId() userId: string, @Param('ean', new ZodPipe(eanSchema)) ean: string) {
    const product = await this.queryBus.execute(new GetProductQuery(userId, ean));
    if (!product) throw new NotFoundException('No product with that barcode');
    return product;
  }
}

const cijeneClient = {
  provide: CijeneClient,
  inject: [AppConfig],
  useFactory: (config: AppConfig) => new CijeneClient({ baseUrl: config.env.CIJENE_API_URL, apiKey: config.env.CIJENE_API_KEY }),
};

/** Prices come from the hosted API or from our copy of the daily archives (PRICE_SOURCE). */
@Module({})
export class PricesModule {
  static forRoot(config: AppConfig): DynamicModule {
    const sourceProviders: Provider[] =
      config.priceSource === 'api'
        ? [cijeneClient, ChainListCheck, { provide: PriceSource, useExisting: CijeneClient }]
        : [ArchivePriceSource, ArchiveImportWorker, { provide: PriceSource, useExisting: ArchivePriceSource }];
    return {
      module: PricesModule,
      global: true,
      controllers: [StoresController, PricesController],
      providers: [
        ...sourceProviders,
        PreferredChainsRepo,
        SetPreferredChainsHandler,
        GetPriceStatusHandler,
        GetPreferredChainsHandler,
        SearchProductsHandler,
        GetProductHandler,
      ],
      exports: [PriceSource, PreferredChainsRepo],
    };
  }
}
