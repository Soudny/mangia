import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { CHAIN_CODES, EXCLUDED_CHAINS } from '@mangia/contracts/chains';
import { CijeneClient } from './cijene.client.js';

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
      this.compare(new Set(await this.cijene.listChains()));
    } catch (error) {
      this.logger.warn(`Could not check the chain list: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private compare(remote: Set<string>): void {
    const known = new Set(CHAIN_CODES);
    const newInApi = [...remote].filter((code) => !known.has(code) && !EXCLUDED_CHAINS.includes(code));
    const missingInApi = [...known].filter((code) => !remote.has(code));
    if (newInApi.length > 0) this.logger.warn(`Chains in the price API but not offered: ${newInApi.join(', ')}`);
    if (missingInApi.length > 0) this.logger.warn(`Offered chains missing from the price API: ${missingInApi.join(', ')}`);
    if (newInApi.length === 0 && missingInApi.length === 0) this.logger.log('Chain list matches the price API');
  }
}
