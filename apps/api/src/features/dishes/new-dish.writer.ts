import { Injectable } from '@nestjs/common';
import type { Course, DishKind, Ref } from '@mangia/contracts/cookbook';
import type { ComponentRecipe, DishLineTarget, LineInput, RecipeLine } from '@mangia/contracts/dishes';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { IngredientNames } from '../../shared/ingredient-names/ingredient-names.js';
import { DishesRepository } from './dishes.repository.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';
import { VersionsRepository } from './versions.repository.js';

/** Something a line names to create: a new component may come with its recipe. */
export type NewTarget = Extract<DishLineTarget, { kind: 'new' }> | Extract<RecipeLine['target'], { kind: 'new' }>;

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
  makeAheadMinutes?: number | null;
  /** The link it was read from. */
  sourceUrl?: string | null;
};

/** One dish being created: who it is for, what its versions are called, and what it has created so far. */
export type NewDishContext = { userId: string; versionName: string; created: Map<string, Ref> };

const recipeOf = (target: NewTarget): ComponentRecipe | undefined => ('recipe' in target ? target.recipe : undefined);

const targetKey = (target: NewTarget) => `${target.type}:${target.name.toLowerCase()}`;

/** Writes a new dish with its first version, and the ingredients and name-only components its lines name. */
@Injectable()
export class NewDishWriter {
  constructor(
    private readonly dishes: DishesRepository,
    private readonly versions: VersionsRepository,
    private readonly refs: RecipeRefsRepository,
    private readonly names: IngredientNames,
  ) {}

  /** Works out the Croatian and English names of the ingredients a new dish added; call it after the dish is saved. */
  translateAddedIngredients(userId: string): Promise<void> {
    return this.names.fillMissingQuietly(userId);
  }

  async create(tx: DbExecutor, dish: DishToCreate): Promise<{ id: number; versionId: number }> {
    const id = await this.dishes.insert(tx, {
      userId: dish.userId,
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      course: dish.course ?? null,
      imageId: dish.imageId ?? null,
      sourceUrl: dish.sourceUrl ?? null,
    });
    const versionId = await this.versions.insert(tx, {
      dishId: id,
      name: dish.versionName,
      status: 'active',
      instructions: dish.instructions,
      servings: dish.servings,
      makeAheadMinutes: dish.makeAheadMinutes,
    });
    await this.dishes.setMainVersion(tx, id, versionId);
    return { id, versionId };
  }

  /** Adds a version's ingredient lines, creating what they name that the cook does not have yet. */
  async insertLines(tx: DbExecutor, context: NewDishContext, versionId: number, lines: readonly RecipeLine[]): Promise<void> {
    const inputs: LineInput[] = [];
    for (const { target, quantity, unit, note } of lines) {
      const ref = target.kind === 'existing' ? target.ref : await this.refFor(tx, context, target);
      inputs.push({ kind: 'item', ref, quantity, unit, note });
    }
    if (inputs.length > 0) await this.versions.insertLines(tx, versionId, inputs);
  }

  /** The ingredient or component a line names, created once per dish when the cook has none of that name. */
  private async refFor(tx: DbExecutor, context: NewDishContext, target: NewTarget): Promise<Ref> {
    const key = targetKey(target);
    const known = context.created.get(key);
    if (known) return known;
    if (target.type === 'component') return this.componentNamed(tx, context, target);
    const ref: Ref = { type: 'ingredient', id: await this.refs.ingredientNamed(tx, context.userId, target.name, target.isStaple) };
    context.created.set(key, ref);
    return ref;
  }

  /** A component the cook has by the name, or a new one with the recipe the line brings when there is one. */
  private async componentNamed(tx: DbExecutor, context: NewDishContext, target: NewTarget): Promise<Ref> {
    const existing = await this.refs.dishNamed(tx, context.userId, target.name);
    if (existing && existing.kind !== 'component') throw ConflictError.alreadyExists();
    const recipe = existing ? undefined : recipeOf(target);
    const { id, versionId } = existing
      ? { id: existing.id, versionId: null }
      : await this.createComponent(tx, context, target.name, recipe);
    const ref: Ref = { type: 'component', id };
    context.created.set(targetKey(target), ref);
    if (versionId !== null && recipe) await this.insertLines(tx, context, versionId, recipe.lines);
    if (target.canBuyToo && !existing?.storeBoughtIngredientId)
      await this.pairWithIngredient(tx, context.userId, { id, name: target.name });
    return ref;
  }

  private async createComponent(tx: DbExecutor, context: NewDishContext, name: string, recipe: ComponentRecipe | undefined) {
    return this.create(tx, {
      userId: context.userId,
      name,
      description: null,
      kind: 'component',
      versionName: context.versionName,
      instructions: recipe?.instructions,
      servings: recipe?.servings,
      makeAheadMinutes: recipe?.makeAheadMinutes,
    });
  }

  /** Lets a component be bought too: links the ingredient of its name, unless that one already stands in for another. */
  private async pairWithIngredient(tx: DbExecutor, userId: string, component: { id: number; name: string }): Promise<void> {
    const ingredientId = await this.refs.ingredientNamed(tx, userId, component.name);
    if ((await this.dishes.componentBoughtAs(tx, ingredientId)) === null) await this.dishes.setStoreBought(tx, component.id, ingredientId);
  }
}
