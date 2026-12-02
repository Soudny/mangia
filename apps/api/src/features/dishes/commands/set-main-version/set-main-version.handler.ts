import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishesRepository } from '../../dishes.repository.js';
import { VersionsRepository } from '../../versions.repository.js';

export class SetMainVersion extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@CommandHandler(SetMainVersion)
export class SetMainVersionHandler implements ICommandHandler<SetMainVersion, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly dishes: DishesRepository,
    private readonly versions: VersionsRepository,
  ) {}

  async execute({ userId, versionId }: SetMainVersion): Promise<void> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    await this.db.transaction(async (tx) => {
      if (version.status !== 'active') await this.versions.update(tx, versionId, { status: 'active' });
      await this.dishes.setMainVersion(tx, dish.id, versionId);
    });
  }
}
