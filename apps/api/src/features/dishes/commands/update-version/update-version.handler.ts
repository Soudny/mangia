import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateVersionCommand } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishPhotos } from '../../dish-photos.js';
import { assertMainStaysActive } from '../../domain/version-rules.js';
import { VersionsRepository } from '../../versions.repository.js';

export class UpdateVersion extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly changes: UpdateVersionCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateVersion)
export class UpdateVersionHandler implements ICommandHandler<UpdateVersion, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly versions: VersionsRepository,
    private readonly photos: DishPhotos,
  ) {}

  async execute({ userId, versionId, changes }: UpdateVersion): Promise<void> {
    const { dish } = await this.ownership.version(userId, versionId);
    assertMainStaysActive(dish.championVariantId === versionId, changes.status);
    if (Object.keys(changes).length === 0) return;
    const instructions = changes.instructions === undefined ? undefined : await this.photos.method(userId, changes.instructions);
    await this.versions.update(this.db, versionId, { ...changes, ...(instructions === undefined ? {} : { instructions }) });
  }
}
