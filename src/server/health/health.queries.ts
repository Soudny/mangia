import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { sql } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';

export interface HealthStatus {
  ok: boolean;
  database: 'up' | 'down';
}

export class GetHealthQuery extends Query<HealthStatus> {}

@QueryHandler(GetHealthQuery)
export class GetHealthHandler implements IQueryHandler<GetHealthQuery, HealthStatus> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute(): Promise<HealthStatus> {
    try {
      await this.db.execute(sql`select 1`);
      return { ok: true, database: 'up' };
    } catch {
      return { ok: false, database: 'down' };
    }
  }
}
