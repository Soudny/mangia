import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { PantryInput } from '../../shared/plan.js';
import { CookbookOwnership } from '../cookbook/ownership.js';
import { DB, type Db } from '../db/db.module.js';
import { pantryItems } from '../db/schema.js';

/** Replaces "what's at home" as a whole. */
export class SetPantryCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly pantry: PantryInput,
  ) {
    super();
  }
}

@CommandHandler(SetPantryCommand)
export class SetPantryHandler implements ICommandHandler<SetPantryCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, pantry }: SetPantryCommand) {
    await this.owns.refs(userId, [
      ...pantry.ingredientIds.map((id) => ({ type: 'ingredient' as const, id })),
      ...pantry.componentIds.map((id) => ({ type: 'component' as const, id })),
    ]);
    await this.db.transaction(async (tx) => {
      await tx.delete(pantryItems).where(eq(pantryItems.userId, userId));
      const rows = [
        ...pantry.ingredientIds.map((itemId) => ({ userId, itemType: 'ingredient' as const, itemId })),
        ...pantry.componentIds.map((itemId) => ({ userId, itemType: 'component' as const, itemId })),
      ];
      if (rows.length) await tx.insert(pantryItems).values(rows);
    });
  }
}
