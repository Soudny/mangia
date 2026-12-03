import { Injectable } from '@nestjs/common';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import { DishesRepository } from './dishes.repository.js';
import { NewDishWriter } from './new-dish.writer.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';

type Named = { id: number; name: string };

/** Pairs components with the ingredients they can be bought as, creating the missing side by name. */
@Injectable()
export class StoreBoughtWriter {
  constructor(
    private readonly dishes: DishesRepository,
    private readonly refs: RecipeRefsRepository,
    private readonly writer: NewDishWriter,
  ) {}

  /** Gives a component the ingredient of its name to buy instead; answers with that ingredient's id. */
  async buyComponent(tx: DbExecutor, userId: string, component: Named): Promise<number> {
    const ingredientId = await this.refs.ingredientNamed(tx, userId, component.name);
    if ((await this.dishes.componentBoughtAs(tx, ingredientId)) !== null) throw ConflictError.alreadyExists();
    await this.dishes.setStoreBought(tx, component.id, ingredientId);
    return ingredientId;
  }

  /** Gives an ingredient a component of its name to make it; answers with that component's id. */
  async makeIngredient(tx: DbExecutor, userId: string, ingredient: Named, versionName: string): Promise<number> {
    const paired = await this.dishes.componentBoughtAs(tx, ingredient.id);
    if (paired !== null) return paired;
    const componentId = await this.componentFor(tx, userId, ingredient.name, versionName);
    await this.dishes.setStoreBought(tx, componentId, ingredient.id);
    return componentId;
  }

  private async componentFor(tx: DbExecutor, userId: string, name: string, versionName: string): Promise<number> {
    const existing = await this.refs.dishNamed(tx, userId, name);
    if (!existing) {
      const created = await this.writer.create(tx, { userId, name, description: null, kind: 'component', versionName });
      return created.id;
    }
    if (existing.kind !== 'component' || existing.storeBoughtIngredientId !== null) throw ConflictError.alreadyExists();
    return existing.id;
  }
}
