import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, eq } from 'drizzle-orm';
import type { DishName } from '@mangia/contracts/cookbook';
import type { DishDetails, StoreBoughtIngredient } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { dishLead } from '../../../../shared/cookbook-graph/lead-time.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../../../../shared/db/schema.js';
import { ingredientNameSql } from '../../../../shared/ingredient-names/ingredient-name-sql.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { toVersionListItem } from '../../version-list-item.js';

export class GetDish extends Query<DishDetails> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

const uniqueByName = (rows: DishName[]): DishName[] =>
  [...new Map(rows.map((row) => [row.id, row])).values()].sort((left, right) => left.name.localeCompare(right.name));

@QueryHandler(GetDish)
export class GetDishHandler implements IQueryHandler<GetDish, DishDetails> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, id }: GetDish): Promise<DishDetails> {
    const dish = await this.ownership.dish(userId, id);
    const [versionRows, storeBought, graph] = await Promise.all([
      this.db.select().from(variants).where(eq(variants.dishId, id)).orderBy(asc(variants.id)),
      this.storeBought(dish.storeBoughtIngredientId),
      this.graphs.load(userId),
    ]);
    const main = versionRows.find((version) => version.id === dish.championVariantId);
    return {
      id: dish.id,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      course: dish.course,
      mainVersionId: dish.championVariantId,
      mainVersionName: main?.name ?? null,
      versionCount: versionRows.length,
      storeBought,
      canFreeze: dish.canFreeze,
      imageId: dish.imageId,
      leadMinutes: dishLead(graph, dish.id),
      sourceUrl: dish.sourceUrl,
      versions: versionRows.map((version) => toVersionListItem(version, dish.championVariantId)),
      usedBy: dish.kind === 'component' ? await this.usedBy(userId, id) : [],
      sharing: { isPublic: dish.isPublic, slug: dish.shareSlug },
    };
  }

  private async storeBought(ingredientId: number | null): Promise<StoreBoughtIngredient | null> {
    if (ingredientId === null) return null;
    const [row] = await this.db
      .select({ id: ingredients.id, name: ingredientNameSql() })
      .from(ingredients)
      .where(eq(ingredients.id, ingredientId));
    return row ?? null;
  }

  private async usedBy(userId: string, componentId: number): Promise<DishName[]> {
    const [viaLines, viaOptions] = await Promise.all([
      this.db
        .selectDistinct({ id: dishes.id, name: dishes.name })
        .from(variantLines)
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), eq(variantLines.componentDishId, componentId))),
      this.db
        .selectDistinct({ id: dishes.id, name: dishes.name })
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), eq(slotOptions.componentDishId, componentId))),
    ]);
    return uniqueByName([...viaLines, ...viaOptions]);
  }
}
