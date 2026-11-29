import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, inArray, sql } from 'drizzle-orm';
import type { DishDetail, DishKind, DishSummary, LineView, NamedRef, Ref, VersionDetail, VersionSummary } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../db/schema.js';
import { toRef } from './cookbook-graph.repo.js';
import { CookbookOwnership } from './ownership.js';

const versionSummary = (v: typeof variants.$inferSelect, mainId: number | null): VersionSummary => ({
  id: v.id,
  name: v.name,
  status: v.status,
  servings: v.servings,
  parentVersionId: v.parentVariantId,
  isMain: v.id === mainId,
  createdAt: v.createdAt.toISOString(),
});

export class ListDishesQuery extends Query<DishSummary[]> {
  constructor(
    readonly userId: string,
    readonly kind?: DishKind,
  ) {
    super();
  }
}

@QueryHandler(ListDishesQuery)
export class ListDishesHandler implements IQueryHandler<ListDishesQuery, DishSummary[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, kind }: ListDishesQuery): Promise<DishSummary[]> {
    const where = kind ? and(eq(dishes.userId, userId), eq(dishes.kind, kind)) : eq(dishes.userId, userId);
    const [rows, counts] = await Promise.all([
      this.db
        .select({ dish: dishes, mainName: variants.name })
        .from(dishes)
        .leftJoin(variants, eq(variants.id, dishes.championVariantId))
        .where(where)
        .orderBy(asc(sql`lower(${dishes.name})`)),
      this.db
        .select({ dishId: variants.dishId, n: count() })
        .from(variants)
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(where)
        .groupBy(variants.dishId),
    ]);
    const byDish = new Map(counts.map((c) => [c.dishId, c.n]));
    return rows.map(({ dish, mainName }) => ({
      id: dish.id,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      mainVersionId: dish.championVariantId,
      mainVersionName: mainName,
      versionCount: byDish.get(dish.id) ?? 0,
    }));
  }
}

export class GetDishQuery extends Query<DishDetail> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@QueryHandler(GetDishQuery)
export class GetDishHandler implements IQueryHandler<GetDishQuery, DishDetail> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id }: GetDishQuery): Promise<DishDetail> {
    const dish = await this.owns.dish(userId, id);
    const versionRows = await this.db.select().from(variants).where(eq(variants.dishId, id)).orderBy(asc(variants.id));
    const main = versionRows.find((v) => v.id === dish.championVariantId);

    let usedBy: { id: number; name: string }[] = [];
    if (dish.kind === 'component') {
      const viaLines = this.db
        .selectDistinct({ id: dishes.id, name: dishes.name })
        .from(variantLines)
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), eq(variantLines.componentDishId, id)));
      const viaOptions = this.db
        .selectDistinct({ id: dishes.id, name: dishes.name })
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), eq(slotOptions.componentDishId, id)));
      const all = [...(await viaLines), ...(await viaOptions)];
      usedBy = [...new Map(all.map((d) => [d.id, d])).values()].sort((a, b) => a.name.localeCompare(b.name));
    }

    return {
      id: dish.id,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      mainVersionId: dish.championVariantId,
      mainVersionName: main?.name ?? null,
      versionCount: versionRows.length,
      versions: versionRows.map((v) => versionSummary(v, dish.championVariantId)),
      usedBy,
    };
  }
}

export class GetVersionQuery extends Query<VersionDetail> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@QueryHandler(GetVersionQuery)
export class GetVersionHandler implements IQueryHandler<GetVersionQuery, VersionDetail> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, versionId }: GetVersionQuery): Promise<VersionDetail> {
    const { version, dish } = await this.owns.version(userId, versionId);
    const [lines, options, parent] = await Promise.all([
      this.db.select().from(variantLines).where(eq(variantLines.variantId, versionId)).orderBy(asc(variantLines.position)),
      this.db
        .select({ option: slotOptions })
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .where(eq(variantLines.variantId, versionId))
        .orderBy(asc(slotOptions.position)),
      version.parentVariantId
        ? this.db.select({ name: variants.name }).from(variants).where(eq(variants.id, version.parentVariantId))
        : Promise.resolve([]),
    ]);

    const refs: Ref[] = [...lines.filter((l) => l.kind === 'item').map(toRef), ...options.map((o) => toRef(o.option))];
    const name = await this.refNames(userId, refs);
    const named = (ref: Ref): NamedRef => ({ ...ref, name: name(ref) });

    const lineViews = lines.map((l): LineView => {
      if (l.kind === 'item') return { kind: 'item', ref: named(toRef(l)), quantity: l.quantity, unit: l.unit, note: l.note };
      return {
        kind: 'slot',
        slotName: l.slotName ?? '',
        quantity: l.quantity,
        unit: l.unit,
        note: l.note,
        options: options
          .filter((o) => o.option.lineId === l.id)
          .map((o) => ({ ref: named(toRef(o.option)), tier: o.option.tier, note: o.option.note })),
      };
    });

    return {
      ...versionSummary(version, dish.championVariantId),
      dishId: dish.id,
      dishName: dish.name,
      dishKind: dish.kind,
      instructions: version.instructions,
      parentVersionName: parent[0]?.name ?? null,
      lines: lineViews,
    };
  }

  private async refNames(userId: string, refs: Ref[]): Promise<(ref: Ref) => string> {
    const ingredientIds = [...new Set(refs.filter((r) => r.type === 'ingredient').map((r) => r.id))];
    const componentIds = [...new Set(refs.filter((r) => r.type === 'component').map((r) => r.id))];
    const [ings, comps] = await Promise.all([
      ingredientIds.length
        ? this.db
            .select({ id: ingredients.id, name: ingredients.name })
            .from(ingredients)
            .where(and(eq(ingredients.userId, userId), inArray(ingredients.id, ingredientIds)))
        : [],
      componentIds.length
        ? this.db
            .select({ id: dishes.id, name: dishes.name })
            .from(dishes)
            .where(and(eq(dishes.userId, userId), inArray(dishes.id, componentIds)))
        : [],
    ]);
    const ingNames = new Map(ings.map((i) => [i.id, i.name]));
    const compNames = new Map(comps.map((c) => [c.id, c.name]));
    return (ref) => (ref.type === 'ingredient' ? ingNames.get(ref.id) : compNames.get(ref.id)) ?? '?';
  }
}

