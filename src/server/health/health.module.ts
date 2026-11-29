import { Controller, Get, Module } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Public } from '../auth/session.js';
import { GetHealthHandler, GetHealthQuery } from './health.queries.js';

@Public()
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
