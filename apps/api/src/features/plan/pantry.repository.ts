import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { SetPantryCommand } from '@mangia/contracts/plan';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { pantryItems } from '../../shared/db/schema.js';
import type { Pantry } from './domain/resolve.js';

@Injectable()
export class PantryRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async load(userId: string): Promise<Pantry> {
    const rows = await this.db
      .select({ itemType: pantryItems.itemType, itemId: pantryItems.itemId })
      .from(pantryItems)
      .where(eq(pantryItems.userId, userId));
    return {
      ingredientIds: new Set(rows.filter((row) => row.itemType === 'ingredient').map((row) => row.itemId)),
      componentIds: new Set(rows.filter((row) => row.itemType === 'component').map((row) => row.itemId)),
    };
  }

  async replace(executor: DbExecutor, userId: string, pantry: SetPantryCommand): Promise<void> {
    await executor.delete(pantryItems).where(eq(pantryItems.userId, userId));
    const rows = [
      ...pantry.ingredientIds.map((itemId) => ({ userId, itemType: 'ingredient' as const, itemId })),
      ...pantry.componentIds.map((itemId) => ({ userId, itemType: 'component' as const, itemId })),
    ];
    if (rows.length === 0) return;
    await executor.insert(pantryItems).values(rows);
  }
}
