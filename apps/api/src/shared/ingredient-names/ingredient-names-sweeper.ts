import { Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { IngredientNames } from './ingredient-names.js';

const FIRST_SWEEP_MS = 60 * 1000;
const SWEEP_EVERY_MS = 60 * 60 * 1000;
const MAX_BATCHES = 20;

/** Translates the ingredients that still have no Croatian or English name: older ones, and those a translation missed. */
@Injectable()
export class IngredientNamesSweeper implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(IngredientNamesSweeper.name);
  private timers: NodeJS.Timeout[] = [];

  constructor(
    private readonly config: AppConfig,
    private readonly names: IngredientNames,
  ) {}

  onApplicationBootstrap(): void {
    if (this.config.env.NODE_ENV === 'test') return;
    const run = () => {
      this.sweep().catch((error: unknown) => {
        this.logger.warn(`Translating ingredient names failed: ${error instanceof Error ? error.message : String(error)}`);
      });
    };
    this.timers = [setTimeout(run, FIRST_SWEEP_MS), setInterval(run, SWEEP_EVERY_MS)];
    for (const timer of this.timers) timer.unref();
  }

  onApplicationShutdown(): void {
    for (const timer of this.timers) clearTimeout(timer);
  }

  /** Translates batches until none are left (or a cap is reached); answers how many ingredients it did. */
  async sweep(): Promise<number> {
    let done = 0;
    for (let batch = 0; batch < MAX_BATCHES; batch++) {
      const count = await this.names.fillMissing();
      done += count;
      if (count === 0) break;
    }
    if (done > 0) this.logger.log(`Translated the names of ${String(done)} ingredients`);
    return done;
  }
}
