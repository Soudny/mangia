import { Injectable } from '@nestjs/common';
import type { ReviseVersionQuery, VersionRevision } from '@mangia/contracts/dishes';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../shared/cookbook-graph/graph.js';
import { requestLang } from '../../shared/http/request-lang.js';
import { toCatalogue } from './domain/catalogue.js';
import { toRevision } from './domain/recipe-revision.js';
import { RecipeReviser } from './recipe-source/recipe-reviser.js';

/** Changes a recipe of one of the cook's dishes as they ask, using what they have in their cookbook. Writes nothing. */
@Injectable()
export class VersionReviser {
  constructor(
    private readonly graphs: CookbookGraphRepository,
    private readonly reviser: RecipeReviser,
  ) {}

  /** The revision, a short name for the recipe with the change, and the cookbook it was made with. */
  async revise(
    userId: string,
    dish: { id: number; name: string },
    query: ReviseVersionQuery,
  ): Promise<{ revision: VersionRevision; versionName: string; graph: CookbookGraph }> {
    const graph = await this.graphs.load(userId);
    const all = toCatalogue(graph);
    // A component is never an ingredient of itself.
    const catalogue = { ...all, components: all.components.filter((component) => component.id !== dish.id) };
    const revised = await this.reviser.revise(query, { dishName: dish.name, catalogue, language: requestLang() });
    return { revision: toRevision(revised, query.recipe, catalogue), versionName: revised.versionName.trim(), graph };
  }
}
