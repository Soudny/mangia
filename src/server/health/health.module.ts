import { Controller, Get, Module } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetHealthHandler, GetHealthQuery } from './health.queries.js';

@Controller('health')
export class HealthController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  get() {
    return this.queryBus.execute(new GetHealthQuery());
  }
}

@Module({ controllers: [HealthController], providers: [GetHealthHandler] })
export class HealthModule {}
