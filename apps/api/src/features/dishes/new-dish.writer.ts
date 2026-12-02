import { Injectable } from '@nestjs/common';
import type { DishKind, Ref } from '@mangia/contracts/cookbook';
import type { DishLineTarget } from '@mangia/contracts/dishes';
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
    const id = await this.dishes.insert(tx, { userId: dish.userId, name: dish.name, description: dish.description, kind: dish.kind });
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
  async refFor(tx: DbExecutor, context: NewDishContext, target: NewTarget): Promise<Ref> {
    const key = targetKey(target);
    const known = context.created.get(key);
    if (known) return known;
    const ref: Ref =
      target.type === 'ingredient'
        ? { type: 'ingredient', id: await this.refs.ingredientNamed(tx, context.userId, target.name) }
        : { type: 'component', id: await this.componentNamed(tx, context, target.name) };
    context.created.set(key, ref);
    return ref;
  }

  private async componentNamed(tx: DbExecutor, { userId, versionName }: NewDishContext, name: string): Promise<number> {
    const existing = await this.refs.dishNamed(tx, userId, name);
    if (existing?.kind === 'component') return existing.id;
    if (existing) throw ConflictError.alreadyExists();
    const { id } = await this.create(tx, { userId, name, description: null, kind: 'component', versionName });
    return id;
  }
}
