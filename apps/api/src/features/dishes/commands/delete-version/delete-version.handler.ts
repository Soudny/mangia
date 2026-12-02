import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { assertKeepsOneVersion, assertMainNotDeleted } from '../../domain/version-rules.js';
import { VersionsRepository } from '../../versions.repository.js';

export class DeleteVersion extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteVersion)
export class DeleteVersionHandler implements ICommandHandler<DeleteVersion, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly versions: VersionsRepository,
  ) {}

  async execute({ userId, versionId }: DeleteVersion): Promise<void> {
    const { dish } = await this.ownership.version(userId, versionId);
    assertMainNotDeleted(dish.championVariantId === versionId);
    assertKeepsOneVersion(await this.versions.countForDish(this.db, dish.id));
    await this.versions.delete(versionId);
  }
}
