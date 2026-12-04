import { Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { ImageStore } from './image-store.js';
import { ImagesRepository, imageKey } from './images.repository.js';

const HOUR_MS = 60 * 60 * 1000;
const FIRST_SWEEP_MS = 10 * 60 * 1000;
const SWEEP_EVERY_MS = 6 * HOUR_MS;
/** An upload gets a day to be used: the cook may still be filling in the form it is for. */
const GRACE_MS = 24 * HOUR_MS;
const BATCH = 200;

/** Deletes photos nothing uses any more: removed from a dish or a step, or uploaded for a form that was never sent. */
@Injectable()
export class ImageSweeper implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(ImageSweeper.name);
  private timers: NodeJS.Timeout[] = [];

  constructor(
    private readonly config: AppConfig,
    private readonly store: ImageStore,
    private readonly images: ImagesRepository,
  ) {}

  onApplicationBootstrap(): void {
    if (this.config.env.NODE_ENV === 'test') return;
    const run = () => {
      this.sweep().catch((error: unknown) => {
        this.logger.warn(`Sweeping unused photos failed: ${error instanceof Error ? error.message : String(error)}`);
      });
    };
    this.timers = [setTimeout(run, FIRST_SWEEP_MS), setInterval(run, SWEEP_EVERY_MS)];
    for (const timer of this.timers) timer.unref();
  }

  onApplicationShutdown(): void {
    for (const timer of this.timers) clearTimeout(timer);
  }

  /** Deletes unused photos; answers how many. */
  async sweep(now = new Date()): Promise<number> {
    let deleted = 0;
    for (;;) {
      const ids = await this.images.unusedBefore(new Date(now.getTime() - GRACE_MS), BATCH);
      if (ids.length === 0) break;
      await this.store.delete(ids.map(imageKey));
      await this.images.delete(ids);
      deleted += ids.length;
      if (ids.length < BATCH) break;
    }
    if (deleted > 0) this.logger.log(`Deleted ${String(deleted)} unused photos`);
    return deleted;
  }
}
