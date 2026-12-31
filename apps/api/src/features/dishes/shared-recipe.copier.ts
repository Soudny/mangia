import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import type { NamedRef, Ref } from '@mangia/contracts/cookbook';
import type { LineInput, LineView, SharedComponent } from '@mangia/contracts/dishes';
import type { IngredientCategory } from '@mangia/contracts/ingredients';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { ingredients } from '../../shared/db/schema.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { numberedName } from './domain/shared-recipe.js';
import { NewDishWriter } from './new-dish.writer.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';
import type { SharedTree } from './shared-recipe.reader.js';
import { VersionsRepository } from './versions.repository.js';

type IngredientNames = { nameHr: string | null; nameEn: string | null; category: IngredientCategory | null; isStaple: boolean };

/** One copy in progress: whose cookbook it goes to, what the source has, and what has been copied so far. */
type Copying = {
  tx: DbExecutor;
  userId: string;
  ingredients: ReadonlyMap<number, IngredientNames>;
  components: ReadonlyMap<number, SharedComponent>;
  copied: Map<string, Ref>;
};

const VERSION_NAME = 'Original';
/** How many "Name (n)" to try before giving up on a free name. */
const MAX_NAME_COUNT = 50;

const refKey = (ref: Ref) => `${ref.type}:${String(ref.id)}`;

/**
 * Copies a shared recipe into a cook's cookbook as a new dish of their own. Ingredients and components they already
 * have by name are used; the rest are added, components with the recipe the source has for them. A dish name they
 * already use gets a number.
 */
@Injectable()
export class SharedRecipeCopier {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly writer: NewDishWriter,
    private readonly versions: VersionsRepository,
    private readonly refs: RecipeRefsRepository,
  ) {}

  /** The names, in both languages, and store categories of the ingredients the shared recipe uses; read before copying. */
  async ingredientNames(tree: SharedTree): Promise<Map<number, IngredientNames>> {
    const all = [tree.recipe, ...tree.components].flatMap((version) =>
      version.lines.flatMap((line) => (line.kind === 'item' ? [line.ref] : line.options.map((option) => option.ref))),
    );
    const ids = [...new Set(all.filter((ref) => ref.type === 'ingredient').map((ref) => ref.id))];
    if (ids.length === 0) return new Map();
    const rows = await this.db
      .select({
        id: ingredients.id,
        nameHr: ingredients.nameHr,
        nameEn: ingredients.nameEn,
        category: ingredients.category,
        isStaple: ingredients.isStaple,
      })
      .from(ingredients)
      .where(and(eq(ingredients.userId, tree.dish.userId), inArray(ingredients.id, ids)));
    return new Map(rows.map(({ id, ...names }) => [id, names]));
  }

  /** Works out the other-language names of ingredients a copy added in one only; call it after the copy is saved. */
  translateAddedIngredients(userId: string): Promise<void> {
    return this.writer.translateAddedIngredients(userId);
  }

  /** Copies the dish in `tx`; answers the new dish's id. */
  async copy(tx: DbExecutor, userId: string, tree: SharedTree, names: ReadonlyMap<number, IngredientNames>): Promise<number> {
    const copying: Copying = {
      tx,
      userId,
      ingredients: names,
      components: new Map(tree.components.map((component) => [component.id, component])),
      copied: new Map(),
    };
    const { dish, recipe } = tree;
    const { id, versionId } = await this.writer.create(tx, {
      userId,
      name: await this.freeName(copying, dish.name),
      description: dish.description,
      kind: dish.kind,
      course: dish.course,
      imageId: dish.imageId,
      versionName: VERSION_NAME,
      instructions: recipe.instructions,
      servings: recipe.servings,
      makeAheadMinutes: recipe.makeAheadMinutes,
      sourceUrl: dish.sourceUrl,
    });
    await this.copyLines(copying, versionId, recipe.lines);
    return id;
  }

  private async copyLines(copying: Copying, versionId: number, lines: readonly LineView[]): Promise<void> {
    const inputs: LineInput[] = [];
    for (const { quantity, unit, note, ...line } of lines) {
      if (line.kind === 'item') {
        inputs.push({ kind: 'item', ref: await this.refOf(copying, line.ref), quantity, unit, note });
        continue;
      }
      const options = [];
      for (const option of line.options) options.push({ ref: await this.refOf(copying, option.ref), tier: option.tier, note: option.note });
      inputs.push({ kind: 'slot', slotName: line.slotName, quantity, unit, note, options });
    }
    if (inputs.length > 0) await this.versions.insertLines(copying.tx, versionId, inputs);
  }

  /** The cook's own ingredient or component for one the source names, found or added once per copy. */
  private async refOf(copying: Copying, ref: NamedRef): Promise<Ref> {
    const known = copying.copied.get(refKey(ref));
    if (known) return known;
    if (ref.type === 'component') return this.componentFor(copying, ref);
    const names = copying.ingredients.get(ref.id) ?? { nameHr: ref.name, nameEn: null, category: null, isStaple: false };
    const copied: Ref = { type: 'ingredient', id: await this.refs.ingredientWithNames(copying.tx, copying.userId, names) };
    copying.copied.set(refKey(ref), copied);
    return copied;
  }

  private async componentFor(copying: Copying, ref: NamedRef): Promise<Ref> {
    const existing = await this.refs.dishNamed(copying.tx, copying.userId, ref.name);
    if (existing?.kind === 'component') {
      const found: Ref = { type: 'component', id: existing.id };
      copying.copied.set(refKey(ref), found);
      return found;
    }
    const source = copying.components.get(ref.id);
    const { id, versionId } = await this.writer.create(copying.tx, {
      userId: copying.userId,
      name: await this.freeName(copying, ref.name),
      description: null,
      kind: 'component',
      versionName: VERSION_NAME,
      instructions: source?.instructions,
      servings: source?.servings,
      makeAheadMinutes: source?.makeAheadMinutes,
    });
    const created: Ref = { type: 'component', id };
    copying.copied.set(refKey(ref), created);
    if (source) await this.copyLines(copying, versionId, source.lines);
    return created;
  }

  /** The name, or the first "Name (n)" the cook does not use yet. */
  private async freeName(copying: Copying, name: string): Promise<string> {
    for (let count = 1; count <= MAX_NAME_COUNT; count++) {
      const candidate = numberedName(name, count);
      if (!(await this.refs.dishNamed(copying.tx, copying.userId, candidate))) return candidate;
    }
    throw ConflictError.alreadyExists();
  }
}
