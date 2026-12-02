import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Public } from '../../shared/http/public.decorator.js';
import { GetHealth } from './queries/get-health/get-health.handler.js';

@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  get() {
    return this.queryBus.execute(new GetHealth());
  }
}
