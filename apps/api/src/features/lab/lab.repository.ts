import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import type { Ref } from '@mangia/contracts/cookbook';
import type { ChoiceSnapshot, Criterion, UpdateCookLogCommand, Winner } from '@mangia/contracts/lab';
import { DB, type Db } from '../../shared/db/db.module.js';
import { cookLogs, dishes, ingredients, matchups, variants } from '../../shared/db/schema.js';
import { ingredientNameSql } from '../../shared/ingredient-names/ingredient-name-sql.js';

export type NewCookLog = {
  userId: string;
  versionId: number;
  cookedAt: string;
  rating: number | null;
  notes: string | null;
  choices: ChoiceSnapshot[];
};

export type NewMatchup = {
  userId: string;
  dishId: number;
  cookLogAId: number;
  cookLogBId: number;
  winner: Winner;
  criteria: Criterion[];
  notes: string | null;
};

export type CookLogDish = { id: number; dishId: number };

const idsOfType = (refs: readonly Ref[], type: Ref['type']) => refs.filter((ref) => ref.type === type).map((ref) => ref.id);

@Injectable()
export class LabRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async insertCookLog({ versionId, ...cookLog }: NewCookLog): Promise<number> {
    const [row] = await this.db
      .insert(cookLogs)
      .values({ ...cookLog, variantId: versionId })
      .returning({ id: cookLogs.id });
    if (!row) throw new Error('Inserting a cook log returned no row');
    return row.id;
  }

  async updateCookLog(userId: string, id: number, changes: UpdateCookLogCommand): Promise<boolean> {
    const updated = await this.db
      .update(cookLogs)
      .set(changes)
      .where(and(eq(cookLogs.id, id), eq(cookLogs.userId, userId)))
      .returning({ id: cookLogs.id });
    return updated.length > 0;
  }

  async deleteCookLog(userId: string, id: number): Promise<boolean> {
    const deleted = await this.db
      .delete(cookLogs)
      .where(and(eq(cookLogs.id, id), eq(cookLogs.userId, userId)))
      .returning({ id: cookLogs.id });
    return deleted.length > 0;
  }

  findCookLogDishes(userId: string, ids: readonly number[]): Promise<CookLogDish[]> {
    return this.db
      .select({ id: cookLogs.id, dishId: variants.dishId })
      .from(cookLogs)
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .where(and(eq(cookLogs.userId, userId), inArray(cookLogs.id, [...ids])));
  }

  async insertMatchup(matchup: NewMatchup): Promise<number> {
    const [row] = await this.db.insert(matchups).values(matchup).returning({ id: matchups.id });
    if (!row) throw new Error('Inserting a matchup returned no row');
    return row.id;
  }

  async deleteMatchup(userId: string, id: number): Promise<boolean> {
    const deleted = await this.db
      .delete(matchups)
      .where(and(eq(matchups.id, id), eq(matchups.userId, userId)))
      .returning({ id: matchups.id });
    return deleted.length > 0;
  }

  async findRefNames(userId: string, refs: readonly Ref[]): Promise<{ ingredients: Map<number, string>; components: Map<number, string> }> {
    const ingredientIds = idsOfType(refs, 'ingredient');
    const componentIds = idsOfType(refs, 'component');
    const [ingredientRows, componentRows] = await Promise.all([
      ingredientIds.length > 0
        ? this.db
            .select({ id: ingredients.id, name: ingredientNameSql() })
            .from(ingredients)
            .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, ingredientIds)))
        : [],
      componentIds.length > 0
        ? this.db
            .select({ id: dishes.id, name: dishes.name })
            .from(dishes)
            .where(and(eq(dishes.userId, userId), inArray(dishes.id, componentIds)))
        : [],
    ]);
    return {
      ingredients: new Map(ingredientRows.map((row) => [row.id, row.name])),
      components: new Map(componentRows.map((row) => [row.id, row.name])),
    };
  }
}
