import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { pantryItems } from '../db/schema.js';
import type { Pantry } from '../domain/resolve.js';

@Injectable()
export class PantryRepo {
  constructor(@Inject(DB) private readonly db: Db) {}

  async load(userId: string): Promise<Pantry> {
    const rows = await this.db.select().from(pantryItems).where(eq(pantryItems.userId, userId));
    return {
      ingredientIds: new Set(rows.filter((r) => r.itemType === 'ingredient').map((r) => r.itemId)),
      componentIds: new Set(rows.filter((r) => r.itemType === 'component').map((r) => r.itemId)),
    };
  }
}
