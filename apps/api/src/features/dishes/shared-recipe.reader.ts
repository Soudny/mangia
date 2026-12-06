import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { SharedComponent, SharedRecipeVersion } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../shared/db/db.module.js';
import { dishes, user, variants } from '../../shared/db/schema.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { componentIdsOf, firstName } from './domain/shared-recipe.js';
import { VersionLinesReader } from './version-lines.reader.js';

export type SharedDish = typeof dishes.$inferSelect;
/** A shared dish with its main version and every component it uses. */
export type SharedTree = {
  dish: SharedDish;
  recipe: SharedRecipeVersion;
  components: SharedComponent[];
};

/** Guards against a runaway read; real recipes use a handful of components. */
const MAX_COMPONENTS = 50;

/** Reads what a public recipe link shows: the dish, its main version, and the components it uses, all the way down. */
@Injectable()
export class SharedRecipeReader {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly lines: VersionLinesReader,
  ) {}

  /** The dish shared under `slug`; not found when there is none or it is no longer public. */
  async publicDish(slug: string): Promise<SharedDish> {
    const [dish] = await this.db
      .select()
      .from(dishes)
      .where(and(eq(dishes.shareSlug, slug), eq(dishes.isPublic, true)));
    if (!dish) throw new NotFoundError('Dish');
    return dish;
  }

  async tree(dish: SharedDish): Promise<SharedTree> {
    const recipe = await this.mainVersion(dish);
    const components: SharedComponent[] = [];
    const seen = new Set<number>([dish.id]);
    let next = componentIdsOf(recipe.lines);
    while (next.length > 0 && components.length < MAX_COMPONENTS) {
      const fresh = next.filter((id) => !seen.has(id));
      for (const id of fresh) seen.add(id);
      const found = await this.componentsOf(dish.userId, fresh);
      components.push(...found);
      next = found.flatMap((component) => componentIdsOf(component.lines));
    }
    return { dish, recipe, components: components.slice(0, MAX_COMPONENTS) };
  }

  /** The first name of the cook who shared a dish. */
  async sharerName(userId: string): Promise<string | null> {
    const [row] = await this.db.select({ name: user.name }).from(user).where(eq(user.id, userId));
    return row ? firstName(row.name) : null;
  }

  private async componentsOf(userId: string, ids: readonly number[]): Promise<SharedComponent[]> {
    if (ids.length === 0) return [];
    const rows = await this.db
      .select()
      .from(dishes)
      .where(and(eq(dishes.userId, userId), inArray(dishes.id, [...ids])));
    const read = await Promise.all(rows.map(async (row) => ({ id: row.id, name: row.name, ...(await this.mainVersion(row)) })));
    return ids.flatMap((id) => read.filter((component) => component.id === id));
  }

  /** A dish's main version, or its first when it has none marked. */
  private async mainVersion(dish: SharedDish): Promise<SharedRecipeVersion> {
    const rows = await this.db.select().from(variants).where(eq(variants.dishId, dish.id)).orderBy(asc(variants.id));
    const version = rows.find((row) => row.id === dish.championVariantId) ?? rows[0];
    if (!version) return { servings: null, makeAheadMinutes: null, instructions: '', lines: [] };
    return {
      servings: version.servings,
      makeAheadMinutes: version.makeAheadMinutes,
      instructions: version.instructions,
      lines: await this.lines.read(dish.userId, version.id),
    };
  }
}
