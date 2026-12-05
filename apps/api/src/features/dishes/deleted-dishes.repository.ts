import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import type { DishKind } from '@mangia/contracts/cookbook';
import type { DeletedDish } from '@mangia/contracts/dishes';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { deletedDishes } from '../../shared/db/schema.js';
import { sourceKey } from './domain/source-link.js';

export type DishDeletion = { userId: string; name: string; kind: DishKind; reason: string | null; sourceUrl: string | null };

/** What the cook deleted, and why: kept so reading a deleted dish's link again can remind them. */
@Injectable()
export class DeletedDishesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async record(executor: DbExecutor, deletion: DishDeletion): Promise<void> {
    const key = deletion.sourceUrl === null ? null : sourceKey(deletion.sourceUrl);
    await executor.insert(deletedDishes).values({ ...deletion, sourceKey: key });
  }

  /** The dishes the cook read from this link and deleted, newest first. */
  async fromSource(userId: string, url: string): Promise<DeletedDish[]> {
    const key = sourceKey(url);
    if (key === null) return [];
    const rows = await this.db
      .select({ name: deletedDishes.name, kind: deletedDishes.kind, reason: deletedDishes.reason, deletedAt: deletedDishes.deletedAt })
      .from(deletedDishes)
      .where(and(eq(deletedDishes.userId, userId), eq(deletedDishes.sourceKey, key)))
      .orderBy(desc(deletedDishes.deletedAt), desc(deletedDishes.id));
    return rows.map((row) => ({ ...row, deletedAt: row.deletedAt.toISOString() }));
  }
}
