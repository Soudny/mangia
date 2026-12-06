import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { Lang } from '@mangia/contracts/common';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { user } from '../../../../shared/db/schema.js';

export class SetUserLang extends Command<void> {
  constructor(
    readonly userId: string,
    readonly lang: Lang,
  ) {
    super();
  }
}

/** Keeps the app language the cook picked, to apply whenever they sign in. */
@CommandHandler(SetUserLang)
export class SetUserLangHandler implements ICommandHandler<SetUserLang, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, lang }: SetUserLang): Promise<void> {
    await this.db.update(user).set({ lang }).where(eq(user.id, userId));
  }
}
