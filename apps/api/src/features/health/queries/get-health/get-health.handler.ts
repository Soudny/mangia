import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { sql } from 'drizzle-orm';
import type { HealthStatus } from '@mangia/contracts/health';
import { DB, type Db } from '../../../../shared/db/db.module.js';

export class GetHealth extends Query<HealthStatus> {}

@QueryHandler(GetHealth)
export class GetHealthHandler implements IQueryHandler<GetHealth, HealthStatus> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute(): Promise<HealthStatus> {
    try {
      await this.db.execute(sql`select 1`);
      return { isOk: true, database: 'up' };
    } catch {
      return { isOk: false, database: 'down' };
    }
  }
}
