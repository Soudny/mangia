import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateDishCommand } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { DishesRepository } from '../../dishes.repository.js';
import { VersionsRepository } from '../../versions.repository.js';

export class CreateDish extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateDishCommand,
  ) {
    super();
  }
}

@CommandHandler(CreateDish)
export class CreateDishHandler implements ICommandHandler<CreateDish, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly dishes: DishesRepository,
    private readonly versions: VersionsRepository,
  ) {}

  execute({ userId, input }: CreateDish): Promise<CreatedId> {
    return this.db.transaction(async (tx) => {
      const id = await this.dishes.insert(tx, { userId, name: input.name, description: input.description, kind: input.kind });
      const versionId = await this.versions.insert(tx, {
        dishId: id,
        name: input.versionName,
        status: 'active',
        instructions: input.instructions,
        servings: input.servings,
      });
      await this.dishes.setMainVersion(tx, id, versionId);
      return { id };
    });
  }
}
