import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { desc, eq } from 'drizzle-orm';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { cookLogs, dishes, variants } from '../../../../shared/db/schema.js';
import { cookLogColumns } from '../../cook-log-columns.js';

export class ListCookLogs extends Query<CookLogDetails[]> {
  constructor(
    readonly userId: string,
    readonly limit: number,
  ) {
    super();
  }
}

@QueryHandler(ListCookLogs)
export class ListCookLogsHandler implements IQueryHandler<ListCookLogs, CookLogDetails[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  execute({ userId, limit }: ListCookLogs): Promise<CookLogDetails[]> {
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
