import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, desc, eq } from 'drizzle-orm';
import type { CookLogDetails, Criterion, DishLabDetails, MatchupDetails } from '@mangia/contracts/lab';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { cookLogs, dishes, matchups, variants } from '../../../../shared/db/schema.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { cookLogColumns } from '../../cook-log-columns.js';
import { optionRecords, type MatchupForRecords } from '../../domain/option-records.js';

export class GetDishLab extends Query<DishLabDetails> {
  constructor(
    readonly userId: string,
    readonly dishId: number,
  ) {
    super();
  }
}

type MatchupRow = typeof matchups.$inferSelect;

const toMatchupDetails = (row: MatchupRow): MatchupDetails => ({
  id: row.id,
  dishId: row.dishId,
  cookLogAId: row.cookLogAId,
  cookLogBId: row.cookLogBId,
  winner: row.winner,
  criteria: row.criteria as Criterion[],
  notes: row.notes,
  createdAt: row.createdAt.toISOString(),
});

function matchupsForRecords(matchupList: readonly MatchupDetails[], logs: readonly CookLogDetails[]): MatchupForRecords[] {
  const logsById = new Map(logs.map((log) => [log.id, log]));
  return matchupList.flatMap((matchup) => {
    const a = logsById.get(matchup.cookLogAId);
    const b = logsById.get(matchup.cookLogBId);
    return a && b ? [{ winner: matchup.winner, a: a.choices, b: b.choices }] : [];
  });
}

@QueryHandler(GetDishLab)
export class GetDishLabHandler implements IQueryHandler<GetDishLab, DishLabDetails> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
  ) {}

  async execute({ userId, dishId }: GetDishLab): Promise<DishLabDetails> {
    const dish = await this.ownership.dish(userId, dishId);
    const [logs, matchupRows] = await Promise.all([this.cookLogs(userId, dishId), this.matchups(userId, dishId)]);
    const matchupList = matchupRows.map(toMatchupDetails);
    const records = optionRecords(matchupsForRecords(matchupList, logs));
    return { dishId: dish.id, dishName: dish.name, cookLogs: logs, matchups: matchupList, records };
  }

  private cookLogs(userId: string, dishId: number): Promise<CookLogDetails[]> {
    return this.db
      .select(cookLogColumns)
      .from(cookLogs)
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(and(eq(cookLogs.userId, userId), eq(dishes.id, dishId)))
      .orderBy(desc(cookLogs.cookedAt), desc(cookLogs.id));
  }

  private matchups(userId: string, dishId: number): Promise<MatchupRow[]> {
    return this.db
      .select()
      .from(matchups)
      .where(and(eq(matchups.userId, userId), eq(matchups.dishId, dishId)))
      .orderBy(desc(matchups.createdAt));
  }
}
