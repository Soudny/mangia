import { BadRequestException, Inject, NotFoundException } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { and, eq, inArray } from 'drizzle-orm';
import type { NamedRef, Ref } from '../../shared/cookbook.js';
import type { CookLogInput, CookLogPatch, MatchupInput } from '../../shared/lab.js';
import { CookbookOwnership } from '../cookbook/ownership.js';
import { DB, type Db } from '../db/db.module.js';
import { cookLogs, dishes, ingredients, matchups, variants } from '../db/schema.js';

export class CreateCookLogCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly input: CookLogInput,
  ) {
    super();
  }
}

@CommandHandler(CreateCookLogCommand)
export class CreateCookLogHandler implements ICommandHandler<CreateCookLogCommand, { id: number }> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, input }: CreateCookLogCommand) {
    await this.owns.version(userId, input.versionId);
    const names = new Set<string>();
    for (const c of input.choices) {
      const key = c.slotName.toLowerCase();
      if (names.has(key)) throw new BadRequestException('Each choice can only be logged once');
      names.add(key);
    }
    const refs = input.choices.map((c) => c.ref);
    await this.owns.refs(userId, refs);
    const name = await this.refNames(userId, refs);
    const [row] = await this.db
      .insert(cookLogs)
      .values({
        userId,
        variantId: input.versionId,
        cookedAt: input.cookedAt,
        rating: input.rating,
        notes: input.notes,
        choices: input.choices.map((c) => ({ slotName: c.slotName, ref: { ...c.ref, name: name(c.ref) } })),
      })
      .returning({ id: cookLogs.id });
    return row!;
  }

  private async refNames(userId: string, refs: Ref[]): Promise<(ref: Ref) => string> {
    const ingIds = refs.filter((r) => r.type === 'ingredient').map((r) => r.id);
    const compIds = refs.filter((r) => r.type === 'component').map((r) => r.id);
    const [ings, comps] = await Promise.all([
      ingIds.length
        ? this.db.select({ id: ingredients.id, name: ingredients.name }).from(ingredients).where(and(eq(ingredients.userId, userId), inArray(ingredients.id, ingIds)))
        : [],
      compIds.length
        ? this.db.select({ id: dishes.id, name: dishes.name }).from(dishes).where(and(eq(dishes.userId, userId), inArray(dishes.id, compIds)))
        : [],
    ]);
    const ingNames = new Map(ings.map((i) => [i.id, i.name]));
    const compNames = new Map(comps.map((c) => [c.id, c.name]));
    return (ref: Ref): NamedRef['name'] => (ref.type === 'ingredient' ? ingNames.get(ref.id) : compNames.get(ref.id)) ?? '?';
  }
}

export class UpdateCookLogCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly patch: CookLogPatch,
  ) {
    super();
  }
}

@CommandHandler(UpdateCookLogCommand)
export class UpdateCookLogHandler implements ICommandHandler<UpdateCookLogCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, id, patch }: UpdateCookLogCommand) {
    if (Object.keys(patch).length === 0) return;
    const updated = await this.db
      .update(cookLogs)
      .set(patch)
      .where(and(eq(cookLogs.id, id), eq(cookLogs.userId, userId)))
      .returning({ id: cookLogs.id });
    if (!updated.length) throw new NotFoundException('Cook log not found');
  }
}

export class DeleteCookLogCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteCookLogCommand)
export class DeleteCookLogHandler implements ICommandHandler<DeleteCookLogCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, id }: DeleteCookLogCommand) {
    // Matchups using this cook cascade away with it.
    const deleted = await this.db
      .delete(cookLogs)
      .where(and(eq(cookLogs.id, id), eq(cookLogs.userId, userId)))
      .returning({ id: cookLogs.id });
    if (!deleted.length) throw new NotFoundException('Cook log not found');
  }
}

/** Two cooks of the same dish, head to head. */
export class CreateMatchupCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly input: MatchupInput,
  ) {
    super();
  }
}

@CommandHandler(CreateMatchupCommand)
export class CreateMatchupHandler implements ICommandHandler<CreateMatchupCommand, { id: number }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, input }: CreateMatchupCommand) {
    const logs = await this.db
      .select({ id: cookLogs.id, dishId: variants.dishId })
      .from(cookLogs)
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .where(and(eq(cookLogs.userId, userId), inArray(cookLogs.id, [input.cookLogAId, input.cookLogBId])));
    if (logs.length !== 2) throw new NotFoundException('Cook log not found');
    if (logs[0]!.dishId !== logs[1]!.dishId) throw new BadRequestException('Both cooks must be of the same dish');
    const [row] = await this.db
      .insert(matchups)
      .values({
        userId,
        dishId: logs[0]!.dishId,
        cookLogAId: input.cookLogAId,
        cookLogBId: input.cookLogBId,
        winner: input.winner,
        criteria: input.criteria,
        notes: input.notes,
      })
      .returning({ id: matchups.id });
    return row!;
  }
}

export class DeleteMatchupCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteMatchupCommand)
export class DeleteMatchupHandler implements ICommandHandler<DeleteMatchupCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, id }: DeleteMatchupCommand) {
    const deleted = await this.db
      .delete(matchups)
      .where(and(eq(matchups.id, id), eq(matchups.userId, userId)))
      .returning({ id: matchups.id });
    if (!deleted.length) throw new NotFoundException('Matchup not found');
  }
}
