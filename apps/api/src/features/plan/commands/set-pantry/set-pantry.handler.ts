import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { Ref } from '@mangia/contracts/cookbook';
import type { SetPantryCommand } from '@mangia/contracts/plan';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { PantryRepository } from '../../pantry.repository.js';

export class SetPantry extends Command<void> {
  constructor(
    readonly userId: string,
    readonly pantry: SetPantryCommand,
  ) {
    super();
  }
}

const pantryRefs = (pantry: SetPantryCommand): Ref[] => [
  ...pantry.ingredientIds.map((id) => ({ type: 'ingredient' as const, id })),
  ...pantry.componentIds.map((id) => ({ type: 'component' as const, id })),
];

@CommandHandler(SetPantry)
export class SetPantryHandler implements ICommandHandler<SetPantry, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly pantries: PantryRepository,
  ) {}

  async execute({ userId, pantry }: SetPantry): Promise<void> {
    await this.ownership.refs(userId, pantryRefs(pantry));
    await this.db.transaction(async (tx) => {
      await this.pantries.replace(tx, userId, pantry);
    });
  }
}
