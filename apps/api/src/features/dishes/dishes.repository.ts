import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import type { DishKind } from '@mangia/contracts/cookbook';
import type { UpdateDishCommand } from '@mangia/contracts/dishes';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { dishes, pantryItems } from '../../shared/db/schema.js';

export type NewDish = { userId: string; name: string; description: string | null; kind: DishKind };

@Injectable()
export class DishesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async insert(executor: DbExecutor, dish: NewDish): Promise<number> {
    const [row] = await executor.insert(dishes).values(dish).returning({ id: dishes.id });
    if (!row) throw new Error('Inserting a dish returned no row');
    return row.id;
  }

  async update(id: number, changes: UpdateDishCommand): Promise<void> {
    await this.db.update(dishes).set(changes).where(eq(dishes.id, id));
  }

  async setMainVersion(executor: DbExecutor, dishId: number, versionId: number | null): Promise<void> {
    await executor.update(dishes).set({ championVariantId: versionId }).where(eq(dishes.id, dishId));
  }

  async delete(executor: DbExecutor, id: number): Promise<void> {
    await executor.delete(dishes).where(eq(dishes.id, id));
  }

  async removeFromPantry(executor: DbExecutor, userId: string, id: number): Promise<void> {
    await executor
      .delete(pantryItems)
      .where(and(eq(pantryItems.userId, userId), eq(pantryItems.itemType, 'component'), eq(pantryItems.itemId, id)));
  }
}
