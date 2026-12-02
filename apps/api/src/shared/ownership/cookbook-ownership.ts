import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import type { Ref } from '@mangia/contracts/cookbook';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, variants } from '../db/schema.js';
import { NotFoundError, ValidationError } from '../errors/app-error.js';

const idsOfType = (refs: readonly Ref[], type: Ref['type']) => [...new Set(refs.filter((ref) => ref.type === type).map((ref) => ref.id))];

@Injectable()
export class CookbookOwnership {
  constructor(@Inject(DB) private readonly db: Db) {}

  async dish(userId: string, dishId: number) {
    const [row] = await this.db
      .select()
      .from(dishes)
      .where(and(eq(dishes.id, dishId), eq(dishes.userId, userId)));
    if (!row) throw new NotFoundError('Dish');
    return row;
  }

  async ingredient(userId: string, ingredientId: number) {
    const [row] = await this.db
      .select()
      .from(ingredients)
      .where(and(eq(ingredients.id, ingredientId), eq(ingredients.userId, userId)));
    if (!row) throw new NotFoundError('Ingredient');
    return row;
  }

  async version(userId: string, versionId: number) {
    const [row] = await this.db
      .select({ version: variants, dish: dishes })
      .from(variants)
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(and(eq(variants.id, versionId), eq(dishes.userId, userId)));
    if (!row) throw new NotFoundError('Recipe version');
    return row;
  }

  async refs(userId: string, refs: readonly Ref[]): Promise<void> {
    const ingredientIds = idsOfType(refs, 'ingredient');
    const componentIds = idsOfType(refs, 'component');
    if (ingredientIds.length > 0) {
      const found = await this.db
        .select({ id: ingredients.id })
        .from(ingredients)
        .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, ingredientIds)));
      if (found.length !== ingredientIds.length) throw new ValidationError('unknown_reference', 'Unknown ingredient');
    }
    if (componentIds.length > 0) {
      const found = await this.db
        .select({ id: dishes.id })
        .from(dishes)
        .where(and(eq(dishes.userId, userId), eq(dishes.kind, 'component'), inArray(dishes.id, componentIds)));
      if (found.length !== componentIds.length) throw new ValidationError('unknown_reference', 'Unknown component');
    }
  }
}
