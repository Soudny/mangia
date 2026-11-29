import { BadRequestException, ConflictException, Inject, UnprocessableEntityException } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { and, asc, count, eq } from 'drizzle-orm';
import type { DishInput, DishPatch, LineInput, VersionPatch } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, pantryItems, slotOptions, variantLines, variants } from '../db/schema.js';
import type { GraphLine } from '../domain/graph.js';
import { lineRefs } from '../domain/graph.js';
import { findLoop } from '../domain/loops.js';
import { CookbookGraphRepo } from './cookbook-graph.repo.js';
import { CookbookOwnership } from './ownership.js';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

const refColumns = (ref: { type: 'ingredient' | 'component'; id: number }) => ({
  ingredientId: ref.type === 'ingredient' ? ref.id : null,
  componentDishId: ref.type === 'component' ? ref.id : null,
});

/** Inserts lines (and choice options) for a version, in order. */
async function insertLines(tx: Tx, versionId: number, lines: readonly LineInput[]): Promise<void> {
  for (const [position, line] of lines.entries()) {
    const [inserted] = await tx
      .insert(variantLines)
      .values({
        variantId: versionId,
        position,
        kind: line.kind,
        ...(line.kind === 'item' ? refColumns(line.ref) : { ingredientId: null, componentDishId: null }),
        slotName: line.kind === 'slot' ? line.slotName : null,
        quantity: line.quantity,
        unit: line.unit,
        note: line.note,
      })
      .returning({ id: variantLines.id });
    if (line.kind === 'slot' && line.options.length > 0) {
      await tx.insert(slotOptions).values(
        line.options.map((o, i) => ({
          lineId: inserted!.id,
          position: i,
          ...refColumns(o.ref),
          tier: o.tier,
          note: o.note,
        })),
      );
    }
  }
}

/** Reads a version's lines back in input form (used to copy a version). */
async function readLines(tx: Tx | Db, versionId: number): Promise<LineInput[]> {
  const lines = await tx.select().from(variantLines).where(eq(variantLines.variantId, versionId)).orderBy(asc(variantLines.position));
  const options = lines.length
    ? await tx
        .select()
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .where(eq(variantLines.variantId, versionId))
        .orderBy(asc(slotOptions.position))
    : [];
  return lines.map((l): LineInput => {
    const ref = l.ingredientId !== null ? { type: 'ingredient' as const, id: l.ingredientId } : { type: 'component' as const, id: l.componentDishId! };
    if (l.kind === 'item') return { kind: 'item', ref, quantity: l.quantity, unit: l.unit, note: l.note };
    return {
      kind: 'slot',
      slotName: l.slotName ?? '',
      quantity: l.quantity,
      unit: l.unit,
      note: l.note,
      options: options
        .filter((o) => o.slot_options.lineId === l.id)
        .map((o) => ({
          ref:
            o.slot_options.ingredientId !== null
              ? { type: 'ingredient' as const, id: o.slot_options.ingredientId }
              : { type: 'component' as const, id: o.slot_options.componentDishId! },
          tier: o.slot_options.tier,
          note: o.slot_options.note,
        })),
    };
  });
}

// ---------------------------------------------------------------------------
// Dishes
// ---------------------------------------------------------------------------

/** Creates a dish or component with one active version that is its main version. */
export class CreateDishCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly input: DishInput,
  ) {
    super();
  }
}

@CommandHandler(CreateDishCommand)
export class CreateDishHandler implements ICommandHandler<CreateDishCommand, { id: number }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  execute({ userId, input }: CreateDishCommand) {
    return this.db.transaction(async (tx) => {
      const [dish] = await tx
        .insert(dishes)
        .values({ userId, name: input.name, description: input.description, kind: input.kind })
        .returning({ id: dishes.id });
      const [version] = await tx
        .insert(variants)
        .values({ dishId: dish!.id, name: input.versionName, status: 'active' })
        .returning({ id: variants.id });
      await tx.update(dishes).set({ championVariantId: version!.id }).where(eq(dishes.id, dish!.id));
      return dish!;
    });
  }
}

export class UpdateDishCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly patch: DishPatch,
  ) {
    super();
  }
}

@CommandHandler(UpdateDishCommand)
export class UpdateDishHandler implements ICommandHandler<UpdateDishCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id, patch }: UpdateDishCommand) {
    await this.owns.dish(userId, id);
    if (Object.keys(patch).length === 0) return;
    await this.db.update(dishes).set(patch).where(eq(dishes.id, id));
  }
}

export class DeleteDishCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteDishCommand)
export class DeleteDishHandler implements ICommandHandler<DeleteDishCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id }: DeleteDishCommand) {
    await this.owns.dish(userId, id);
    await this.db.transaction(async (tx) => {
      // Dishes and versions reference each other: clear the main version first.
      await tx.update(dishes).set({ championVariantId: null }).where(eq(dishes.id, id));
      // Components used in other recipes are protected by RESTRICT foreign keys (409).
      await tx.delete(dishes).where(eq(dishes.id, id));
      await tx
        .delete(pantryItems)
        .where(and(eq(pantryItems.userId, userId), eq(pantryItems.itemType, 'component'), eq(pantryItems.itemId, id)));
    });
  }
}

// ---------------------------------------------------------------------------
// Versions
// ---------------------------------------------------------------------------

export class UpdateVersionCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly patch: VersionPatch,
  ) {
    super();
  }
}

@CommandHandler(UpdateVersionCommand)
export class UpdateVersionHandler implements ICommandHandler<UpdateVersionCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, versionId, patch }: UpdateVersionCommand) {
    const { dish } = await this.owns.version(userId, versionId);
    if (patch.status && patch.status !== 'active' && dish.championVariantId === versionId) {
      throw new ConflictException('The main version must stay active');
    }
    if (Object.keys(patch).length === 0) return;
    await this.db.update(variants).set(patch).where(eq(variants.id, versionId));
  }
}

/** Replaces a version's ingredient list, after ownership and loop checks. */
export class SaveVersionLinesCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly lines: LineInput[],
  ) {
    super();
  }
}

@CommandHandler(SaveVersionLinesCommand)
export class SaveVersionLinesHandler implements ICommandHandler<SaveVersionLinesCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
    private readonly graphs: CookbookGraphRepo,
  ) {}

  async execute({ userId, versionId, lines }: SaveVersionLinesCommand) {
    const { dish } = await this.owns.version(userId, versionId);
    const graphLines: GraphLine[] = lines.map((l) =>
      l.kind === 'item' ? { kind: 'item', ref: l.ref } : { kind: 'slot', slotName: l.slotName, options: l.options },
    );
    await this.owns.refs(userId, lineRefs(graphLines));

    const graph = await this.graphs.load(userId);
    const loop = findLoop(graph, dish.id, versionId, graphLines);
    if (loop) {
      const names = loop.map((id) => graph.dishes.get(id)?.name ?? String(id));
      throw new UnprocessableEntityException(`This would make the recipe contain itself: ${names.join(' → ')}`);
    }

    await this.db.transaction(async (tx) => {
      await tx.delete(variantLines).where(eq(variantLines.variantId, versionId));
      await insertLines(tx, versionId, lines);
      await tx.update(variants).set({ updatedAt: new Date() }).where(eq(variants.id, versionId));
    });
  }
}

/** "Try a variation": copies a version into a new experimental one. */
export class CreateVariationCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly name: string | undefined,
  ) {
    super();
  }
}

@CommandHandler(CreateVariationCommand)
export class CreateVariationHandler implements ICommandHandler<CreateVariationCommand, { id: number }> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, versionId, name }: CreateVariationCommand) {
    const { version, dish } = await this.owns.version(userId, versionId);
    return this.db.transaction(async (tx) => {
      const [{ n } = { n: 0 }] = await tx.select({ n: count() }).from(variants).where(eq(variants.dishId, dish.id));
      const [created] = await tx
        .insert(variants)
        .values({
          dishId: dish.id,
          parentVariantId: version.id,
          name: name ?? `${version.name} #${n + 1}`,
          instructions: version.instructions,
          servings: version.servings,
          status: 'experimental',
        })
        .returning({ id: variants.id });
      await insertLines(tx, created!.id, await readLines(tx, version.id));
      return created!;
    });
  }
}

/** Makes a version the main version (champion); it becomes active if it wasn't. */
export class SetMainVersionCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@CommandHandler(SetMainVersionCommand)
export class SetMainVersionHandler implements ICommandHandler<SetMainVersionCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, versionId }: SetMainVersionCommand) {
    const { version, dish } = await this.owns.version(userId, versionId);
    await this.db.transaction(async (tx) => {
      if (version.status !== 'active') await tx.update(variants).set({ status: 'active' }).where(eq(variants.id, versionId));
      await tx.update(dishes).set({ championVariantId: versionId }).where(eq(dishes.id, dish.id));
    });
  }
}

export class DeleteVersionCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteVersionCommand)
export class DeleteVersionHandler implements ICommandHandler<DeleteVersionCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, versionId }: DeleteVersionCommand) {
    const { dish } = await this.owns.version(userId, versionId);
    if (dish.championVariantId === versionId) {
      throw new ConflictException("The main version can't be deleted. Make another version the main one first.");
    }
    const [{ n } = { n: 0 }] = await this.db.select({ n: count() }).from(variants).where(eq(variants.dishId, dish.id));
    if (n <= 1) throw new BadRequestException('A recipe needs at least one version');
    await this.db.delete(variants).where(eq(variants.id, versionId));
  }
}
