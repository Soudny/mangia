import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, desc, eq } from 'drizzle-orm';
import type { Criterion, CookLog, DishLab, Matchup } from '../../shared/lab.js';
import { CookbookOwnership } from '../cookbook/ownership.js';
import { DB, type Db } from '../db/db.module.js';
import { cookLogs, dishes, matchups, variants } from '../db/schema.js';
import { optionRecords } from '../domain/records.js';

const cookLogColumns = {
  id: cookLogs.id,
  dishId: dishes.id,
  dishName: dishes.name,
  versionId: variants.id,
  versionName: variants.name,
  cookedAt: cookLogs.cookedAt,
  rating: cookLogs.rating,
  notes: cookLogs.notes,
  choices: cookLogs.choices,
};

export class ListCookLogsQuery extends Query<CookLog[]> {
  constructor(
    readonly userId: string,
    readonly limit: number,
  ) {
    super();
  }
}

@QueryHandler(ListCookLogsQuery)
export class ListCookLogsHandler implements IQueryHandler<ListCookLogsQuery, CookLog[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  execute({ userId, limit }: ListCookLogsQuery): Promise<CookLog[]> {
    return this.db
      .select(cookLogColumns)
      .from(cookLogs)
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(eq(cookLogs.userId, userId))
      .orderBy(desc(cookLogs.cookedAt), desc(cookLogs.id))
      .limit(limit);
  }
}

/** Cook logs, matchups and option records for one dish. */
export class GetDishLabQuery extends Query<DishLab> {
  constructor(
    readonly userId: string,
    readonly dishId: number,
  ) {
    super();
  }
}

@QueryHandler(GetDishLabQuery)
export class GetDishLabHandler implements IQueryHandler<GetDishLabQuery, DishLab> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, dishId }: GetDishLabQuery): Promise<DishLab> {
    const dish = await this.owns.dish(userId, dishId);
    const [logs, rows] = await Promise.all([
      this.db
        .select(cookLogColumns)
        .from(cookLogs)
        .innerJoin(variants, eq(variants.id, cookLogs.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(cookLogs.userId, userId), eq(dishes.id, dishId)))
        .orderBy(desc(cookLogs.cookedAt), desc(cookLogs.id)),
      this.db
        .select()
        .from(matchups)
        .where(and(eq(matchups.userId, userId), eq(matchups.dishId, dishId)))
        .orderBy(desc(matchups.createdAt)),
    ]);
    const byId = new Map(logs.map((l) => [l.id, l]));
    const matchupViews: Matchup[] = rows.map((m) => ({
      id: m.id,
      dishId: m.dishId,
      cookLogAId: m.cookLogAId,
      cookLogBId: m.cookLogBId,
      winner: m.winner,
      criteria: m.criteria as Criterion[],
      notes: m.notes,
      createdAt: m.createdAt.toISOString(),
    }));
    const records = optionRecords(
      matchupViews
        .filter((m) => byId.has(m.cookLogAId) && byId.has(m.cookLogBId))
        .map((m) => ({ winner: m.winner, a: byId.get(m.cookLogAId)!.choices, b: byId.get(m.cookLogBId)!.choices })),
    );
    return { dishId: dish.id, dishName: dish.name, cookLogs: logs, matchups: matchupViews, records };
  }
}
