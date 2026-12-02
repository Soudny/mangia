import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { VersionsRepository } from '../../versions.repository.js';

export class CreateVariation extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly name: string | undefined,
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
  ) {}

  async execute({ userId, versionId, name }: CreateVariation): Promise<CreatedId> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    return this.db.transaction(async (tx) => {
      const versionCount = await this.versions.countForDish(tx, dish.id);
      const id = await this.versions.insert(tx, {
        dishId: dish.id,
        parentVersionId: version.id,
        name: name ?? `${version.name} #${String(versionCount + 1)}`,
        instructions: version.instructions,
        servings: version.servings,
        status: 'experimental',
      });
      await this.versions.insertLines(tx, id, await this.versions.readLines(tx, version.id));
      return { id };
    });
  }
}
