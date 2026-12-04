import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { NamedRef, Ref } from '@mangia/contracts/cookbook';
import type { LineView, VersionDetails } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { toRef } from '../../../../shared/cookbook-graph/graph.js';
import { versionTiming } from '../../../../shared/cookbook-graph/lead-time.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../../../../shared/db/schema.js';
import { ingredientNameSql } from '../../../../shared/ingredient-names/ingredient-name-sql.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { toVersionListItem } from '../../version-list-item.js';

export class GetVersion extends Query<VersionDetails> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

type LineRow = typeof variantLines.$inferSelect;
type OptionRow = typeof slotOptions.$inferSelect;
type Namer = (ref: Ref) => NamedRef;

const idsOfType = (refs: readonly Ref[], type: Ref['type']) => [...new Set(refs.filter((ref) => ref.type === type).map((ref) => ref.id))];

const toLineView = (line: LineRow, options: OptionRow[], named: Namer): LineView => {
  const extras = { quantity: line.quantity, unit: line.unit, note: line.note };
  if (line.kind === 'item') return { kind: 'item', ref: named(toRef(line)), ...extras };
  return {
    kind: 'slot',
    slotName: line.slotName ?? '',
    ...extras,
    options: options
      .filter((option) => option.lineId === line.id)
      .map((option) => ({ ref: named(toRef(option)), tier: option.tier, note: option.note })),
  };
};

@QueryHandler(GetVersion)
export class GetVersionHandler implements IQueryHandler<GetVersion, VersionDetails> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly graphs: CookbookGraphRepository,
  ) {}

  async execute({ userId, versionId }: GetVersion): Promise<VersionDetails> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    const [lines, options, parentName, graph] = await Promise.all([
      this.db.select().from(variantLines).where(eq(variantLines.variantId, versionId)).orderBy(asc(variantLines.position)),
      this.options(versionId),
      this.versionName(version.parentVariantId),
      this.graphs.load(userId),
    ]);
    const refs: Ref[] = [...lines.filter((line) => line.kind === 'item').map(toRef), ...options.map(toRef)];
    const named = await this.namer(userId, refs);
    return {
      ...toVersionListItem(version, dish.championVariantId),
      dishId: dish.id,
      dishName: dish.name,
      dishKind: dish.kind,
      instructions: version.instructions,
      parentVersionName: parentName,
      lines: lines.map((line) => toLineView(line, options, named)),
      timing: versionTiming(graph, graph.versions.get(versionId) ?? { id: versionId, dishId: dish.id, lines: [] }),
    };
  }

  private async options(versionId: number): Promise<OptionRow[]> {
    const rows = await this.db
      .select({ option: slotOptions })
      .from(slotOptions)
      .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
      .where(eq(variantLines.variantId, versionId))
      .orderBy(asc(slotOptions.position));
    return rows.map((row) => row.option);
  }

  private async versionName(id: number | null): Promise<string | null> {
    if (id === null) return null;
    const [row] = await this.db.select({ name: variants.name }).from(variants).where(eq(variants.id, id));
    return row?.name ?? null;
  }

  private async namer(userId: string, refs: Ref[]): Promise<Namer> {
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
    const ingredientNames = new Map(ingredientRows.map((row) => [row.id, row.name]));
    const componentNames = new Map(componentRows.map((row) => [row.id, row.name]));
    return (ref) => ({ ...ref, name: (ref.type === 'ingredient' ? ingredientNames.get(ref.id) : componentNames.get(ref.id)) ?? '?' });
  }
}
