import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import type pg from 'pg';
import { AppConfig } from '../../config.js';
import { DB, PG_POOL, type Db } from '../../db/db.module.js';
import { ArchivePriceSource } from './archive-price-source.js';
import { ArchiveImporter } from './importer.js';

const FIRST_RUN_DELAY_MS = 15_000;

/**
 * In-process worker: shortly after startup and then every PRICE_IMPORT_INTERVAL_HOURS, imports the
 * newest Cijene daily archive if it isn't imported yet. Runs only when prices come from the
 * archives. A sleeping host (e.g. a free Render service) catches up on its next start.
 */
@Injectable()
export class ArchiveImportWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger('PriceArchive');
  private readonly importer: ArchiveImporter;
  private timers: NodeJS.Timeout[] = [];
  private running = false;

  constructor(
    private readonly config: AppConfig,
    @Inject(PG_POOL) pool: pg.Pool,
    @Inject(DB) db: Db,
    private readonly source: ArchivePriceSource,
  ) {
    this.importer = new ArchiveImporter(pool, db, { listUrl: config.env.PRICE_ARCHIVE_LIST_URL, logger: this.logger });
  }

  onApplicationBootstrap(): void {
    const hours = this.config.priceImportIntervalHours;
    if (hours <= 0) {
      if (!this.source.isConfigured) {
        this.logger.warn('No price archive imported yet and the import worker is off: run `npm run prices:import`');
      }
      return;
    }
    this.logger.log(`Price archive worker checks for a new archive every ${hours} h`);
    this.timers.push(setTimeout(() => void this.runOnce(), FIRST_RUN_DELAY_MS).unref());
    this.timers.push(setInterval(() => void this.runOnce(), hours * 3_600_000).unref());
  }

  onApplicationShutdown(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  async runOnce(): Promise<void> {
    if (this.running) return;
    this.running = true;
    const started = Date.now();
    try {
      const result = await this.importer.importLatest();
      if (result.status === 'imported') {
        await this.source.refresh();
        this.logger.log(`Import took ${Math.round((Date.now() - started) / 1000)} s`);
      } else if (result.status === 'busy') {
        this.logger.log('Another price import is running; skipping');
      }
    } catch (err) {
      this.logger.error(`Price archive import failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.running = false;
    }
  }
}
