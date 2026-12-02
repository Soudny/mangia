import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ArchivePriceSource } from '../../../shared/price-source/archive-price-source.js';

@Injectable()
export class ArchiveImportReminder implements OnApplicationBootstrap {
  private readonly logger = new Logger('PriceArchive');

  constructor(private readonly source: ArchivePriceSource) {}

  onApplicationBootstrap(): void {
    if (this.source.isConfigured) return;
    this.logger.warn('No price archive imported yet and the import worker is off: run `npm run prices:import`');
  }
}
