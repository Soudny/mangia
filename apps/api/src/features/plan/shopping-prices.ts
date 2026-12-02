import { Injectable, Logger } from '@nestjs/common';
import type { Product } from '@mangia/contracts/prices';
import { PricesNotSetUpError, PricesUnavailableError } from '../../shared/errors/app-error.js';
import { PriceSource } from '../../shared/price-source/price-source.js';
import type { PriceTable } from './domain/shopping.js';

export type PriceLookup =
  { isPriced: false; note: 'notConfigured' | 'unavailable' } | { isPriced: true; prices: PriceTable; note: 'somePricesMissing' | null };

const CONCURRENT_LOOKUPS = 5;
const NOT_SET_UP = 'notSetUp';
const FAILED = 'failed';

type Outcome = Product | null | typeof NOT_SET_UP | typeof FAILED;

async function mapLimit<T, R>(items: readonly T[], limit: number, map: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  const queue = [...items.entries()];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [index, item] = next;
      results[index] = await map(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const toPriceTable = (eans: readonly string[], outcomes: readonly Outcome[]): PriceTable => {
  const table = new Map<string, Map<string, number>>();
  for (const [index, outcome] of outcomes.entries()) {
    const ean = eans[index];
    if (ean && outcome && typeof outcome === 'object')
      table.set(ean, new Map(outcome.chains.map((price) => [price.chain, price.minCents])));
  }
  return table;
};

@Injectable()
export class ShoppingPrices {
  private readonly logger = new Logger('ShoppingPlan');

  constructor(private readonly source: PriceSource) {}

  async lookUp(eans: readonly string[], chains: readonly string[]): Promise<PriceLookup> {
    const outcomes = await mapLimit(eans, CONCURRENT_LOOKUPS, (ean) => this.priceOf(ean, chains));
    if (outcomes.includes(NOT_SET_UP)) return { isPriced: false, note: 'notConfigured' };
    const failures = outcomes.filter((outcome) => outcome === FAILED).length;
    if (failures === eans.length) return { isPriced: false, note: 'unavailable' };
    return { isPriced: true, prices: toPriceTable(eans, outcomes), note: failures > 0 ? 'somePricesMissing' : null };
  }

  private async priceOf(ean: string, chains: readonly string[]): Promise<Outcome> {
    try {
      return await this.source.getProduct(ean, chains);
    } catch (error) {
      if (error instanceof PricesNotSetUpError) return NOT_SET_UP;
      if (!(error instanceof PricesUnavailableError)) throw error;
      this.logger.warn(`Price lookup failed for ${ean}: ${error.message}`);
      return FAILED;
    }
  }
}
