import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ReviseVersionQuery, VersionRevision } from '@mangia/contracts/dishes';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { VersionReviser } from '../../version-reviser.js';

export class ReviseVersion extends Query<VersionRevision> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly query: ReviseVersionQuery,
  ) {
    super();
  }
}

/** Changes the recipe the cook is editing as they ask, for them to check and save. */
@QueryHandler(ReviseVersion)
export class ReviseVersionHandler implements IQueryHandler<ReviseVersion, VersionRevision> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly reviser: VersionReviser,
  ) {}

  async execute({ userId, versionId, query }: ReviseVersion): Promise<VersionRevision> {
    const { dish } = await this.ownership.version(userId, versionId);
    const { revision } = await this.reviser.revise(userId, dish, query);
    return revision;
  }
}
