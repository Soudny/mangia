import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, sql } from 'drizzle-orm';
import type { DishKind } from '@mangia/contracts/cookbook';
import type { DishListItem } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { dishLead } from '../../../../shared/cookbook-graph/lead-time.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { dishes, ingredients, variants } from '../../../../shared/db/schema.js';
import { ingredientNameSql } from '../../../../shared/ingredient-names/ingredient-name-sql.js';

export class ListDishes extends Query<DishListItem[]> {
  constructor(
    readonly userId: string,
    readonly kind?: DishKind,
  ) {
    super();
  }
}

@QueryHandler(ListDishes)
export class ListDishesHandler implements IQueryHandler<ListDishes, DishListItem[]> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, kind }: ListDishes): Promise<DishListItem[]> {
    const where = kind ? and(eq(dishes.userId, userId), eq(dishes.kind, kind)) : eq(dishes.userId, userId);
    const [rows, counts, graph] = await Promise.all([
      this.db
        .select({ dish: dishes, mainVersionName: variants.name, storeBoughtName: sql<string | null>`${ingredientNameSql()}` })
        .from(dishes)
        .leftJoin(variants, eq(variants.id, dishes.championVariantId))
        .leftJoin(ingredients, eq(ingredients.id, dishes.storeBoughtIngredientId))
        .where(where)
        .orderBy(asc(sql`lower(${dishes.name})`)),
      this.db
        .select({ dishId: variants.dishId, versions: count() })
        .from(variants)
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(where)
        .groupBy(variants.dishId),
      this.graphs.load(userId),
    ]);
    const versionCounts = new Map(counts.map((row) => [row.dishId, row.versions]));
    return rows.map(({ dish, mainVersionName, storeBoughtName }) => ({
      id: dish.id,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      course: dish.course,
      mainVersionId: dish.championVariantId,
      mainVersionName,
      versionCount: versionCounts.get(dish.id) ?? 0,
      storeBought:
        dish.storeBoughtIngredientId !== null && storeBoughtName !== null
          ? { id: dish.storeBoughtIngredientId, name: storeBoughtName }
          : null,
      canFreeze: dish.canFreeze,
      imageId: dish.imageId,
      leadMinutes: dishLead(graph, dish.id),
      sourceUrl: dish.sourceUrl,
    }));
  }
}
