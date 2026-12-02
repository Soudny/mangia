import { Controller, Get, Param, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { EanParams, SearchProductsQuery } from '@mangia/contracts/prices';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { GetPriceStatus } from './queries/get-price-status/get-price-status.handler.js';
import { GetProduct } from './queries/get-product/get-product.handler.js';
import { SearchProducts } from './queries/search-products/search-products.handler.js';

@Controller('prices')
export class PricesController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('status')
  status() {
    return this.queryBus.execute(new GetPriceStatus());
  }

  @Get('search')
  search(@UserId() userId: string, @Query(parse(SearchProductsQuery)) query: SearchProductsQuery) {
    return this.queryBus.execute(new SearchProducts(userId, query));
  }

  @Get('products/:ean')
  product(@UserId() userId: string, @Param(parse(EanParams)) { ean }: EanParams) {
    return this.queryBus.execute(new GetProduct(userId, ean));
  }
}
