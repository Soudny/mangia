import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { CHAIN_CODES, EXCLUDED_CHAINS } from '../../shared/chains.js';
import { CijeneClient } from './cijene.client.js';

/** On startup, compares the API's chains with our hardcoded list in the background. Never blocks startup. */
@Injectable()
export class ChainListCheck implements OnApplicationBootstrap {
  private readonly logger = new Logger('Prices');

  constructor(private readonly cijene: CijeneClient) {}

  onApplicationBootstrap(): void {
    if (!this.cijene.isConfigured) {
      this.logger.warn('CIJENE_API_KEY is not set: price lookup is not set up');
      return;
    }
    void this.check();
  }

  private async check(): Promise<void> {
    try {
      const remote = new Set(await this.cijene.listChains());
      const known = new Set(CHAIN_CODES);
      const newInApi = [...remote].filter((c) => !known.has(c) && !EXCLUDED_CHAINS.includes(c));
      const missingInApi = [...known].filter((c) => !remote.has(c));
      if (newInApi.length) this.logger.warn(`Chains in the price API but not offered: ${newInApi.join(', ')}`);
      if (missingInApi.length) this.logger.warn(`Offered chains missing from the price API: ${missingInApi.join(', ')}`);
      if (!newInApi.length && !missingInApi.length) this.logger.log('Chain list matches the price API');
    } catch (err) {
      this.logger.warn(`Could not check the chain list: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
