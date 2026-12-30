import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ReviseVersionQuery, VersionRevision } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { requestLang } from '../../../../shared/http/request-lang.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { toCatalogue } from '../../domain/catalogue.js';
import { toRevision } from '../../domain/recipe-revision.js';
import { RecipeReviser } from '../../recipe-source/recipe-reviser.js';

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
    private readonly graphs: CookbookGraphRepository,
    private readonly reviser: RecipeReviser,
  ) {}

  async execute({ userId, versionId, query }: ReviseVersion): Promise<VersionRevision> {
    const { dish } = await this.ownership.version(userId, versionId);
    const all = toCatalogue(await this.graphs.load(userId));
    // A component is never an ingredient of itself.
    const catalogue = { ...all, components: all.components.filter((component) => component.id !== dish.id) };
    const revised = await this.reviser.revise(query, { dishName: dish.name, catalogue, language: requestLang() });
    return toRevision(revised, query.recipe, catalogue);
  }
}
