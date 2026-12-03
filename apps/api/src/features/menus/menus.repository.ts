import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { dishes, menuItems, menus } from '../../shared/db/schema.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { findPgError } from '../../shared/errors/pg-errors.js';
import type { FoundDish, MenuItemRow } from './domain/menu-dishes.js';
import { newSlug } from './domain/slug.js';

export type NewMenu = { userId: string; name: string; description: string | null };
export type MenuChanges = { name?: string; description?: string | null; isPublic?: boolean };

const UNIQUE_VIOLATION = '23505';
const SLUG_RETRIES = 3;

async function withFreshSlug<T>(write: (slug: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await write(newSlug());
    } catch (error) {
      if (attempt >= SLUG_RETRIES || findPgError(error)?.code !== UNIQUE_VIOLATION) throw error;
    }
  }
}

@Injectable()
export class MenusRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async assertOwned(userId: string, menuId: number): Promise<void> {
    const [row] = await this.db
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.id, menuId), eq(menus.userId, userId)));
    if (!row) throw new NotFoundError('Menu');
  }

  insert(menu: NewMenu): Promise<number> {
    return withFreshSlug(async (publicSlug) => {
      const [row] = await this.db
        .insert(menus)
        .values({ ...menu, publicSlug })
        .returning({ id: menus.id });
      if (!row) throw new Error('Inserting a menu returned no row');
      return row.id;
    });
  }

  async update(id: number, changes: MenuChanges): Promise<void> {
    await this.db.update(menus).set(changes).where(eq(menus.id, id));
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(menus).where(eq(menus.id, id));
  }

  replaceSlug(id: number): Promise<void> {
    return withFreshSlug(async (publicSlug) => {
      await this.db.update(menus).set({ publicSlug }).where(eq(menus.id, id));
    });
  }

  findDishKinds(userId: string, dishIds: readonly number[]): Promise<FoundDish[]> {
    return this.db
      .select({ id: dishes.id, kind: dishes.kind })
      .from(dishes)
      .where(and(eq(dishes.userId, userId), inArray(dishes.id, [...dishIds])));
  }

  async clearItems(executor: DbExecutor, menuId: number): Promise<void> {
    await executor.delete(menuItems).where(eq(menuItems.menuId, menuId));
  }

  async insertItems(executor: DbExecutor, rows: readonly MenuItemRow[]): Promise<void> {
    if (rows.length === 0) return;
    await executor
      .insert(menuItems)
      .values([...rows])
      .execute();
  }

  async touch(executor: DbExecutor, menuId: number): Promise<void> {
    await executor.update(menus).set({ updatedAt: new Date() }).where(eq(menus.id, menuId));
  }
}
