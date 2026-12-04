import { Inject, Injectable } from '@nestjs/common';
import { asc, count, eq } from 'drizzle-orm';
import type { Ref, VersionStatus } from '@mangia/contracts/cookbook';
import type { LineInput, SlotOptionInput, UpdateVersionCommand } from '@mangia/contracts/dishes';
import { toRef } from '../../shared/cookbook-graph/graph.js';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { slotOptions, variantLines, variants } from '../../shared/db/schema.js';

export type NewVersion = {
  dishId: number;
  name: string;
  status: VersionStatus;
  parentVersionId?: number;
  instructions?: string;
  servings?: number | null;
  makeAheadMinutes?: number | null;
};

type LineRow = typeof variantLines.$inferSelect;
type OptionRow = typeof slotOptions.$inferSelect;

const refColumns = (ref: Ref) => ({
  ingredientId: ref.type === 'ingredient' ? ref.id : null,
  componentDishId: ref.type === 'component' ? ref.id : null,
});

const lineColumns = (versionId: number, position: number, line: LineInput) => ({
  variantId: versionId,
  position,
  kind: line.kind,
  ...(line.kind === 'item' ? refColumns(line.ref) : { ingredientId: null, componentDishId: null }),
  slotName: line.kind === 'slot' ? line.slotName : null,
  quantity: line.quantity,
  unit: line.unit,
  note: line.note,
});

const toOptionInput = (option: OptionRow): SlotOptionInput => ({ ref: toRef(option), tier: option.tier, note: option.note });

const toLineInput = (line: LineRow, options: OptionRow[]): LineInput => {
  const extras = { quantity: line.quantity, unit: line.unit, note: line.note };
  if (line.kind === 'item') return { kind: 'item', ref: toRef(line), ...extras };
  return {
    kind: 'slot',
    slotName: line.slotName ?? '',
    ...extras,
    options: options.filter((option) => option.lineId === line.id).map(toOptionInput),
  };
};

export type VersionChanges = UpdateVersionCommand & { updatedAt?: Date };

@Injectable()
export class VersionsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async insert(executor: DbExecutor, { parentVersionId, ...version }: NewVersion): Promise<number> {
    const [row] = await executor
      .insert(variants)
      .values({ ...version, parentVariantId: parentVersionId })
      .returning({ id: variants.id });
    if (!row) throw new Error('Inserting a recipe version returned no row');
    return row.id;
  }

  async update(executor: DbExecutor, id: number, changes: VersionChanges): Promise<void> {
    await executor.update(variants).set(changes).where(eq(variants.id, id));
  }

  async countForDish(executor: DbExecutor, dishId: number): Promise<number> {
    const [row] = await executor.select({ versions: count() }).from(variants).where(eq(variants.dishId, dishId));
    return row?.versions ?? 0;
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(variants).where(eq(variants.id, id));
  }

  async insertLines(executor: DbExecutor, versionId: number, lines: readonly LineInput[]): Promise<void> {
    for (const [position, line] of lines.entries()) {
      const [inserted] = await executor
        .insert(variantLines)
        .values(lineColumns(versionId, position, line))
        .returning({ id: variantLines.id });
      if (!inserted) throw new Error('Inserting a recipe line returned no row');
      if (line.kind === 'slot' && line.options.length > 0) await this.insertOptions(executor, inserted.id, line.options);
    }
  }

  private async insertOptions(executor: DbExecutor, lineId: number, options: readonly SlotOptionInput[]): Promise<void> {
    const rows = options.map((option, position) => ({ lineId, position, ...refColumns(option.ref), tier: option.tier, note: option.note }));
    const insert = executor.insert(slotOptions).values(rows);
    await insert;
  }

  async deleteLines(executor: DbExecutor, versionId: number): Promise<void> {
    await executor.delete(variantLines).where(eq(variantLines.variantId, versionId));
  }

  async readLines(executor: DbExecutor, versionId: number): Promise<LineInput[]> {
    const lines = await executor
      .select()
      .from(variantLines)
      .where(eq(variantLines.variantId, versionId))
      .orderBy(asc(variantLines.position));
    if (lines.length === 0) return [];
    const options = await executor
      .select({ option: slotOptions })
      .from(slotOptions)
      .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
      .where(eq(variantLines.variantId, versionId))
      .orderBy(asc(slotOptions.position));
    const optionRows = options.map((row) => row.option);
    return lines.map((line) => toLineInput(line, optionRows));
  }
}
