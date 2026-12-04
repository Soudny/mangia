import { Injectable } from '@nestjs/common';
import type { Course, DishKind, Ref } from '@mangia/contracts/cookbook';
import type { DishLineTarget, LineInput } from '@mangia/contracts/dishes';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { DishesRepository } from './dishes.repository.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';
import { VersionsRepository } from './versions.repository.js';

export type NewTarget = Extract<DishLineTarget, { kind: 'new' }>;

export type DishToCreate = {
  userId: string;
  name: string;
  description: string | null;
  kind: DishKind;
  course?: Course | null;
  imageId?: string | null;
  versionName: string;
  instructions?: string;
  servings?: number | null;
};

/** One dish being created: who it is for, what its versions are called, and what it has created so far. */
export type NewDishContext = { userId: string; versionName: string; created: Map<string, Ref> };

const targetKey = (target: NewTarget) => `${target.type}:${target.name.toLowerCase()}`;

/** Writes a new dish with its first version, and the ingredients and name-only components its lines name. */
@Injectable()
export class NewDishWriter {
  constructor(
    private readonly dishes: DishesRepository,
    private readonly versions: VersionsRepository,
    private readonly refs: RecipeRefsRepository,
  ) {}

  async create(tx: DbExecutor, dish: DishToCreate): Promise<{ id: number; versionId: number }> {
    const id = await this.dishes.insert(tx, {
      userId: dish.userId,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      course: dish.course ?? null,
      imageId: dish.imageId ?? null,
    });
    const versionId = await this.versions.insert(tx, {
      dishId: id,
      name: dish.versionName,
      status: 'active',
      instructions: dish.instructions,
      servings: dish.servings,
    });
    await this.dishes.setMainVersion(tx, id, versionId);
    return { id, versionId };
  }

  /** The ingredient or component a line names, created once per dish when the cook has none of that name. */
  /** Adds the first version's ingredient lines. */
  async insertLines(tx: DbExecutor, versionId: number, lines: readonly LineInput[]): Promise<void> {
    if (lines.length > 0) await this.versions.insertLines(tx, versionId, lines);
  }

  async refFor(tx: DbExecutor, context: NewDishContext, target: NewTarget): Promise<Ref> {
    const key = targetKey(target);
    const known = context.created.get(key);
    if (known) return known;
    const ref: Ref =
      target.type === 'ingredient'
        ? { type: 'ingredient', id: await this.refs.ingredientNamed(tx, context.userId, target.name, target.isStaple) }
        : { type: 'component', id: await this.componentNamed(tx, context, target) };
    context.created.set(key, ref);
    return ref;
  }

  private async componentNamed(tx: DbExecutor, { userId, versionName }: NewDishContext, target: NewTarget): Promise<number> {
    const existing = await this.refs.dishNamed(tx, userId, target.name);
    if (existing && existing.kind !== 'component') throw ConflictError.alreadyExists();
    const id = existing?.id ?? (await this.createComponent(tx, userId, target.name, versionName));
    if (target.canBuyToo && !existing?.storeBoughtIngredientId) await this.pairWithIngredient(tx, userId, { id, name: target.name });
    return id;
  }

  private async createComponent(tx: DbExecutor, userId: string, name: string, versionName: string): Promise<number> {
    const { id } = await this.create(tx, { userId, name, description: null, kind: 'component', versionName });
    return id;
  }

  /** Lets a component be bought too: links the ingredient of its name, unless that one already stands in for another. */
  private async pairWithIngredient(tx: DbExecutor, userId: string, component: { id: number; name: string }): Promise<void> {
    const ingredientId = await this.refs.ingredientNamed(tx, userId, component.name);
    if ((await this.dishes.componentBoughtAs(tx, ingredientId)) === null) await this.dishes.setStoreBought(tx, component.id, ingredientId);
  }
}
