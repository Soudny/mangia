import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { versionTiming } from '../../../../shared/cookbook-graph/lead-time.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { variants } from '../../../../shared/db/schema.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { VersionLinesReader } from '../../version-lines.reader.js';
import { toVersionListItem } from '../../version-list-item.js';

export class GetVersion extends Query<VersionDetails> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
  ) {
    super();
  }
}

@QueryHandler(GetVersion)
export class GetVersionHandler implements IQueryHandler<GetVersion, VersionDetails> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly graphs: CookbookGraphRepository,
    private readonly lines: VersionLinesReader,
  ) {}

  async execute({ userId, versionId }: GetVersion): Promise<VersionDetails> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    const [lines, parentName, graph] = await Promise.all([
      this.lines.read(userId, versionId),
      this.versionName(version.parentVariantId),
      this.graphs.load(userId),
    ]);
    return {
      ...toVersionListItem(version, dish.championVariantId),
      dishId: dish.id,
      dishName: dish.name,
      dishKind: dish.kind,
      instructions: version.instructions,
      parentVersionName: parentName,
      lines,
      timing: versionTiming(graph, graph.versions.get(versionId) ?? { id: versionId, dishId: dish.id, lines: [] }),
    };
  }

  private async versionName(id: number | null): Promise<string | null> {
    if (id === null) return null;
    const [row] = await this.db.select({ name: variants.name }).from(variants).where(eq(variants.id, id));
    return row?.name ?? null;
  }
}
