import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { Me } from '@mangia/contracts/auth';
import type { SessionUser } from '../../../../shared/auth/session-user.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { user as users } from '../../../../shared/db/schema.js';

export class GetMe extends Query<Me> {
  constructor(readonly user: SessionUser) {
    super();
  }
}

/** The signed-in cook, with the app language they picked. */
@QueryHandler(GetMe)
export class GetMeHandler implements IQueryHandler<GetMe, Me> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ user }: GetMe): Promise<Me> {
    const [row] = await this.db.select({ lang: users.lang }).from(users).where(eq(users.id, user.id));
    return { ...user, lang: row?.lang ?? null };
  }
}
