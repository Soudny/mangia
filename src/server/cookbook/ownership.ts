import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import type { Ref } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, variants } from '../db/schema.js';

/** Ownership checks for ids that arrive from the client. Other users' rows look like they don't exist. */
@Injectable()
export class CookbookOwnership {
  constructor(@Inject(DB) private readonly db: Db) {}

  async dish(userId: string, dishId: number) {
    const [row] = await this.db
      .select()
      .from(dishes)
      .where(and(eq(dishes.id, dishId), eq(dishes.userId, userId)));
    if (!row) throw new NotFoundException('Dish not found');
    return row;
  }

  async ingredient(userId: string, ingredientId: number) {
    const [row] = await this.db
      .select()
      .from(ingredients)
      .where(and(eq(ingredients.id, ingredientId), eq(ingredients.userId, userId)));
    if (!row) throw new NotFoundException('Ingredient not found');
    return row;
  }

  /** A version together with its dish, if the dish belongs to the user. */
  async version(userId: string, versionId: number) {
    const [row] = await this.db
      .select({ version: variants, dish: dishes })
      .from(variants)
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(and(eq(variants.id, versionId), eq(dishes.userId, userId)));
    if (!row) throw new NotFoundException('Recipe version not found');
    return row;
  }

  /** Checks that every ref is the user's ingredient or the user's component. */
  async refs(userId: string, refs: readonly Ref[]): Promise<void> {
    const ingredientIds = [...new Set(refs.filter((r) => r.type === 'ingredient').map((r) => r.id))];
    const componentIds = [...new Set(refs.filter((r) => r.type === 'component').map((r) => r.id))];
    if (ingredientIds.length) {
      const found = await this.db
        .select({ id: ingredients.id })
        .from(ingredients)
        .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, ingredientIds)));
      if (found.length !== ingredientIds.length) throw new BadRequestException('Unknown ingredient');
    }
    if (componentIds.length) {
      const found = await this.db
        .select({ id: dishes.id })
        .from(dishes)
        .where(and(eq(dishes.userId, userId), eq(dishes.kind, 'component'), inArray(dishes.id, componentIds)));
      if (found.length !== componentIds.length) throw new BadRequestException('Unknown component');
    }
  }
}
