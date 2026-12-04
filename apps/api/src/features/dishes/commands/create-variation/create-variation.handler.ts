import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishesRepository } from '../../dishes.repository.js';
import { assertAllStoreBought, buyInstead } from '../../domain/store-bought.js';
import { VersionsRepository } from '../../versions.repository.js';

export class CreateVariation extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly name: string | undefined,
    /** Components the variation buys instead of making. */
    readonly storeBoughtFor: readonly number[] = [],
  ) {
    super();
  }
}

@CommandHandler(CreateVariation)
export class CreateVariationHandler implements ICommandHandler<CreateVariation, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly versions: VersionsRepository,
    private readonly dishes: DishesRepository,
  ) {}

  async execute({ userId, versionId, name, storeBoughtFor }: CreateVariation): Promise<CreatedId> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    return this.db.transaction(async (tx) => {
      const storeBought = await this.dishes.storeBoughtOf(tx, userId, storeBoughtFor);
      assertAllStoreBought(storeBoughtFor, storeBought);
      const versionCount = await this.versions.countForDish(tx, dish.id);
      const id = await this.versions.insert(tx, {
        dishId: dish.id,
        parentVersionId: version.id,
        name: name ?? `${version.name} #${String(versionCount + 1)}`,
        instructions: version.instructions,
        servings: version.servings,
        makeAheadMinutes: version.makeAheadMinutes,
        status: 'experimental',
      });
      await this.versions.insertLines(tx, id, buyInstead(await this.versions.readLines(tx, version.id), storeBought));
      return { id };
    });
  }
}
