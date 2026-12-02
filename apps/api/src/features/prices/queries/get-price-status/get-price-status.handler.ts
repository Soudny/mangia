import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { PriceStatus } from '@mangia/contracts/prices';
import { PriceSource } from '../../../../shared/price-source/price-source.js';

export class GetPriceStatus extends Query<PriceStatus> {}

@QueryHandler(GetPriceStatus)
export class GetPriceStatusHandler implements IQueryHandler<GetPriceStatus, PriceStatus> {
  constructor(private readonly prices: PriceSource) {}

  execute(): Promise<PriceStatus> {
    return Promise.resolve({ isConfigured: this.prices.isConfigured, source: this.prices.kind, asOf: this.prices.asOf() });
  }
}
