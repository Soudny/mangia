import { Injectable } from '@nestjs/common';
import type { Ref } from '@mangia/contracts/cookbook';
import type { LineInput, RevisionItem, RevisionLine, RevisionRecipe } from '@mangia/contracts/dishes';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { RecipeNotChangedError } from '../../shared/errors/app-error.js';
import { IngredientNames } from '../../shared/ingredient-names/ingredient-names.js';
import { assertNoRecipeLoop } from './domain/recipe-loop.js';
import { toRevisionLine } from './domain/recipe-revision.js';
import { toGraphLines } from './domain/to-graph-lines.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';
import { VersionLinesReader } from './version-lines.reader.js';
import { VersionReviser } from './version-reviser.js';

type Original = { id: number; servings: number | null; makeAheadMinutes: number | null; instructions: string };

/** Works what the cook wants different into a version's recipe, for a variation of it to be created with. */
@Injectable()
export class VariationChanger {
  constructor(
    private readonly reader: VersionLinesReader,
    private readonly reviser: VersionReviser,
    private readonly refs: RecipeRefsRepository,
    private readonly names: IngredientNames,
  ) {}

  /** The changed recipe and a name for it; throws, telling the cook why, when nothing could be changed. */
  async change(
    userId: string,
    { dish, version }: { dish: { id: number; name: string }; version: Original },
    request: string,
  ): Promise<{ recipe: RevisionRecipe; versionName: string }> {
    const saved = await this.reader.read(userId, version.id);
    const { servings, makeAheadMinutes, instructions } = version;
    const recipe = { servings, makeAheadMinutes, instructions, lines: saved.map(toRevisionLine) };
    const { revision, versionName, graph } = await this.reviser.revise(userId, dish, { request, recipe });
    if (!revision.isChanged) throw new RecipeNotChangedError(revision.reply);
    const existing = revision.recipe.lines.flatMap(existingRefs).map((ref): LineInput => ({ kind: 'item', ref, ...NO_EXTRAS }));
    assertNoRecipeLoop(graph, dish.id, null, toGraphLines(existing));
    return { recipe: revision.recipe, versionName };
  }

  /** The changed recipe's lines to store, adding the ingredients the cook does not have yet. */
  async lines(tx: DbExecutor, userId: string, lines: readonly RevisionLine[]): Promise<LineInput[]> {
    const inputs: LineInput[] = [];
    for (const line of lines) {
      if (line.kind === 'item') {
        const { item, ...rest } = line;
        inputs.push({ ...rest, ref: await this.refFor(tx, userId, item) });
        continue;
      }
      const options = [];
      for (const { item, ...option } of line.options) options.push({ ...option, ref: await this.refFor(tx, userId, item) });
      inputs.push({ ...line, options });
    }
    return inputs;
  }

  /** Works out the other language's names of the ingredients added; call it once the variation is saved. */
  translateAdded(userId: string): Promise<void> {
    return this.names.fillMissingQuietly(userId);
  }

  private async refFor(tx: DbExecutor, userId: string, { ref, name, isStaple }: RevisionItem): Promise<Ref> {
    return ref ?? { type: 'ingredient', id: await this.refs.ingredientNamed(tx, userId, name, isStaple) };
  }
}

const NO_EXTRAS = { quantity: null, unit: null, note: null };

const existingRefs = (line: RevisionLine): Ref[] =>
  (line.kind === 'item' ? [line.item] : line.options.map((option) => option.item)).flatMap(({ ref }) => (ref ? [ref] : []));
