import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { LineInput } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { lineRefs } from '../../../../shared/cookbook-graph/graph.js';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { assertNoRecipeLoop } from '../../domain/recipe-loop.js';
import { toGraphLines } from '../../domain/to-graph-lines.js';
import { VersionsRepository } from '../../versions.repository.js';

export class SaveVersionLines extends Command<void> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly lines: LineInput[],
  ) {
    super();
  }
}

@CommandHandler(SaveVersionLines)
export class SaveVersionLinesHandler implements ICommandHandler<SaveVersionLines, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly graphs: CookbookGraphRepository,
    private readonly versions: VersionsRepository,
  ) {}

  async execute({ userId, versionId, lines }: SaveVersionLines): Promise<void> {
    const { dish } = await this.ownership.version(userId, versionId);
    const graphLines = toGraphLines(lines);
    await this.ownership.refs(userId, lineRefs(graphLines));
    assertNoRecipeLoop(await this.graphs.load(userId), dish.id, versionId, graphLines);

    await this.db.transaction(async (tx) => {
      await this.versions.deleteLines(tx, versionId);
      await this.versions.insertLines(tx, versionId, lines);
      await this.versions.update(tx, versionId, { updatedAt: new Date() });
    });
  }
}
