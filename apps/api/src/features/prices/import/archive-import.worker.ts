import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import type pg from 'pg';
import { AppConfig } from '../../../shared/config/app-config.js';
import { DB, PG_POOL, type Db } from '../../../shared/db/db.module.js';
import { ArchivePriceSource } from '../../../shared/price-source/archive-price-source.js';
import { ArchiveImporter, type ImportResult } from './archive-importer.js';

const FIRST_RUN_DELAY_MS = 15_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_SECOND = 1000;

@Injectable()
export class ArchiveImportWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger('PriceArchive');
  private readonly importer: ArchiveImporter;
  private timers: NodeJS.Timeout[] = [];
  private isRunning = false;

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
    this.logger.log(`Price archive worker checks for a new archive every ${hours} h`);
    this.timers.push(
      setTimeout(() => void this.runOnce(), FIRST_RUN_DELAY_MS).unref(),
      setInterval(() => void this.runOnce(), hours * MS_PER_HOUR).unref(),
    );
  }

  onApplicationShutdown(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }

  async runOnce(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    const started = Date.now();
    try {
      await this.report(await this.importer.importLatest(), started);
    } catch (error) {
      this.logger.error(`Price archive import failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      this.isRunning = false;
    }
  }

  private async report(result: ImportResult, started: number): Promise<void> {
    if (result.status === 'imported') {
      await this.source.refresh();
      this.logger.log(`Import took ${Math.round((Date.now() - started) / MS_PER_SECOND)} s`);
    }
    if (result.status === 'busy') this.logger.log('Another price import is running; skipping');
  }
}
