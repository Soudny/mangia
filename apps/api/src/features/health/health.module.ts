import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { GetHealthHandler } from './queries/get-health/get-health.handler.js';

@Module({ controllers: [HealthController], providers: [GetHealthHandler] })
export class HealthModule {}
