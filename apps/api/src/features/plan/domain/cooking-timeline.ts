import type { Ref } from '@mangia/contracts/cookbook';
import type { FreezableComponent, PlanTask } from '@mangia/contracts/plan';
import type { CookbookGraph, GraphLine, GraphVersion } from '../../../shared/cookbook-graph/graph.js';
import { methodSessions } from './method-sessions.js';
import { createResolver, mainVersionOf, NOTHING_ON_HAND } from './resolve.js';

export const SHOP_TASK_KEY = 'shop';

export const cookTaskKey = (recipeId: number, sessionIndex: number) => `${String(recipeId)}:${String(sessionIndex)}`;

/** A recipe the plan makes: how long before serving it has to be ready, and for which planned dishes. */
type MadeRecipe = { id: number; version: GraphVersion; readyBy: number; depth: number; forDishes: Set<string> };

type TimelineOptions = {
  /** By how long before serving the shopping has to be done, or null when there is nothing to buy. */
  shopByMinutes: number | null;
  doneKeys: ReadonlySet<string>;
};

class RecipeCollector {
  readonly recipes = new Map<number, MadeRecipe>();
  private readonly resolver: ReturnType<typeof createResolver>;

  constructor(private readonly graph: CookbookGraph) {
    this.resolver = createResolver(graph, NOTHING_ON_HAND);
  }

  /**
   * Walks a recipe into the components it uses (through choices, the option the shopping list buys), keeping for each
   * the earliest time it is needed. A component is needed when the recipe that uses it starts, and has to be ready its
   * make-ahead before that.
   */
  collect(id: number, neededBy: number, dishName: string, stack: readonly number[] = []): void {
    if (stack.includes(id)) return;
    const version = mainVersionOf(this.graph, this.graph.dishes.get(id));
    if (!version) return;
    const readyBy = neededBy + (version.makeAheadMinutes ?? 0);
    const known = this.recipes.get(id);
    const recipe = known ?? { id, version, readyBy, depth: stack.length, forDishes: new Set<string>() };
    recipe.readyBy = Math.max(recipe.readyBy, readyBy);
    recipe.depth = Math.max(recipe.depth, stack.length);
    if (stack.length > 0) recipe.forDishes.add(dishName);
    this.recipes.set(id, recipe);
    const startsAt = readyBy + (version.waitMinutes ?? 0);
    for (const line of version.lines) {
      const ref = this.refOf(line);
      if (ref?.type === 'component') this.collect(ref.id, startsAt, dishName, [...stack, id]);
    }
  }

  private refOf(line: GraphLine): Ref | null {
    return line.kind === 'item' ? line.ref : (this.resolver.pickOption(line)?.ref ?? null);
  }
}

/** A recipe's sessions laid out backwards from when it has to be ready: the last one ends its wait right then. */
function recipeTasks(graph: CookbookGraph, recipe: MadeRecipe, doneKeys: ReadonlySet<string>): PlanTask[] {
  const sessions = methodSessions(recipe.version.instructions ?? '');
  const dish = graph.dishes.get(recipe.id);
  let at = recipe.readyBy;
  const times = sessions.map(() => 0);
  for (let index = sessions.length - 1; index >= 0; index--) {
    at += sessions[index]?.waitAfterMinutes ?? 0;
    times[index] = at;
  }
  return sessions.map((session, index) => {
    const key = cookTaskKey(recipe.id, index);
    return {
      key,
      kind: 'cook',
      minutesBefore: times[index] ?? 0,
      recipe: { id: recipe.id, name: dish?.name ?? '?', isComponent: dish?.kind === 'component' },
      forDishes: dishNames(recipe),
      session: index + 1,
      sessionCount: sessions.length,
      steps: session.steps,
      waitAfterMinutes: session.waitAfterMinutes,
      isDone: doneKeys.has(key),
    };
  });
}

const shopTask = (minutesBefore: number, doneKeys: ReadonlySet<string>): PlanTask => ({
  key: SHOP_TASK_KEY,
  kind: 'shop',
  minutesBefore,
  recipe: null,
  forDishes: [],
  session: 1,
  sessionCount: 1,
  steps: [],
  waitAfterMinutes: 0,
  isDone: doneKeys.has(SHOP_TASK_KEY),
});

/** Every recipe the planned dishes are made with, components in the freezer included. */
function recipesOf(graph: CookbookGraph, dishIds: readonly number[]): MadeRecipe[] {
  const collector = new RecipeCollector(graph);
  for (const dishId of dishIds) collector.collect(dishId, 0, graph.dishes.get(dishId)?.name ?? '?');
  return [...collector.recipes.values()];
}

const dishNames = (recipe: MadeRecipe) => [...recipe.forDishes].sort((a, b) => a.localeCompare(b));

/** The components of the planned dishes that can be frozen, by name; one planned to be made itself is not offered. */
export function freezableComponents(graph: CookbookGraph, dishIds: readonly number[]): FreezableComponent[] {
  return recipesOf(graph, dishIds)
    .flatMap((recipe): FreezableComponent[] => {
      const dish = graph.dishes.get(recipe.id);
      const isFrozen = dish?.isFrozen ?? false;
      if (dish?.kind !== 'component' || dishIds.includes(recipe.id) || !(dish.canFreeze || isFrozen)) return [];
      return [{ id: dish.id, name: dish.name, forDishes: dishNames(recipe), isFrozen }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * What to do for the planned dishes and when, earliest first: each recipe's method in sessions split at its waits,
 * components before what uses them (one in the freezer is not made), and the shopping before the first recipe that needs something bought.
 */
export function cookingTimeline(graph: CookbookGraph, dishIds: readonly number[], options: TimelineOptions): PlanTask[] {
  const recipes = recipesOf(graph, dishIds).filter((recipe) => !graph.dishes.get(recipe.id)?.isFrozen);
  const depthOf = new Map(recipes.map((recipe) => [recipe.id, recipe.depth]));
  const tasks = recipes.flatMap((recipe) => recipeTasks(graph, recipe, options.doneKeys));
  if (options.shopByMinutes !== null) tasks.push(shopTask(options.shopByMinutes, options.doneKeys));
  // At the same time, the shopping comes first, then components before the recipes that use them.
  const order = (task: PlanTask) => (task.recipe ? (depthOf.get(task.recipe.id) ?? 0) : Number.MAX_SAFE_INTEGER);
  tasks.sort(
    (a, b) =>
      b.minutesBefore - a.minutesBefore ||
      order(b) - order(a) ||
      (a.recipe?.name ?? '').localeCompare(b.recipe?.name ?? '') ||
      a.session - b.session,
  );
  return tasks;
}
