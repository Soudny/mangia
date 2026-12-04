import type { Ref } from '@mangia/contracts/cookbook';
import type { ResolveProblem } from '@mangia/contracts/plan';
import type { CookbookGraph, GraphAmount, GraphLine } from '../../../shared/cookbook-graph/graph.js';
import { ownMinutes } from '../../../shared/cookbook-graph/lead-time.js';
import { createResolver, mainVersionOf, NOTHING_ON_HAND, type ResolvedChoice } from './resolve.js';

export type PlannedDishRef = { dishId: number; portions: number };

/** What the planned dishes need of one ingredient: amounts per unit ('' for a plain count), and which dishes use it. */
export type IngredientNeed = {
  ingredientId: number;
  amounts: Map<string, number>;
  hasUnmeasured: boolean;
  usedBy: Set<number>;
  /** How long before serving the earliest recipe that uses it starts (a dough made the day before). */
  neededAheadMinutes: number;
};

export type ShoppingNeeds = {
  needs: Map<number, IngredientNeed>;
  choices: ResolvedChoice[];
  problems: ResolveProblem[];
};

const COUNT = '';

/** How much a dish's recipe is multiplied by: its portions over what it serves, or 1 when it does not say. */
export function scaleFactor(portions: number, servings: number | null | undefined): number {
  return servings ? portions / servings : 1;
}

/** `readyBy` is how long before serving what the walked lines name has to be ready (bought, or made). */
type Walk = { factor: number; dishId: number; stack: readonly number[]; readyBy: number };

class NeedsCollector {
  readonly needs = new Map<number, IngredientNeed>();
  private readonly resolver: ReturnType<typeof createResolver>;

  constructor(private readonly graph: CookbookGraph) {
    this.resolver = createResolver(graph, NOTHING_ON_HAND);
  }

  collectDish(id: number, walk: Walk): void {
    if (walk.stack.includes(id)) return;
    const version = mainVersionOf(this.graph, this.graph.dishes.get(id));
    if (!version) return;
    const inner = { ...walk, stack: [...walk.stack, id], readyBy: walk.readyBy + ownMinutes(version) };
    for (const line of version.lines) {
      const ref = this.refOf(line);
      if (ref) this.collectRef(ref, line, inner);
    }
  }

  private refOf(line: GraphLine): Ref | null {
    return line.kind === 'item' ? line.ref : (this.resolver.pickOption(line)?.ref ?? null);
  }

  private collectRef(ref: Ref, amount: GraphAmount, walk: Walk): void {
    if (ref.type === 'component') {
      this.collectDish(ref.id, walk);
      return;
    }
    const need: IngredientNeed = this.needs.get(ref.id) ?? {
      ingredientId: ref.id,
      amounts: new Map(),
      hasUnmeasured: false,
      usedBy: new Set(),
      neededAheadMinutes: 0,
    };
    need.usedBy.add(walk.dishId);
    need.neededAheadMinutes = Math.max(need.neededAheadMinutes, walk.readyBy);
    if (amount.quantity === null || amount.quantity === undefined) {
      need.hasUnmeasured = true;
    } else {
      const unit = amount.unit ?? COUNT;
      need.amounts.set(unit, (need.amounts.get(unit) ?? 0) + amount.quantity * walk.factor);
    }
    this.needs.set(ref.id, need);
  }

  resolution(dishId: number) {
    return this.resolver.resolveDish(dishId);
  }
}

/**
 * Everything the planned dishes need, following their main versions into components and through choices (the option
 * the cook would use when buying everything). Components are made in full for each dish that uses them. An ingredient
 * is needed when the recipe that uses it starts: before its dish, by the dish's waits and make-ahead, and before that
 * by those of every component it is in.
 */
export function shoppingNeeds(graph: CookbookGraph, dishes: readonly PlannedDishRef[]): ShoppingNeeds {
  const collector = new NeedsCollector(graph);
  const choices: ResolvedChoice[] = [];
  const problems: ResolveProblem[] = [];
  for (const { dishId, portions } of dishes) {
    const servings = mainVersionOf(graph, graph.dishes.get(dishId))?.servings;
    collector.collectDish(dishId, { factor: scaleFactor(portions, servings), dishId, stack: [], readyBy: 0 });
    const resolution = collector.resolution(dishId);
    choices.push(...resolution.choices);
    if (resolution.problem) problems.push(resolution.problem);
  }
  return { needs: collector.needs, choices, problems };
}
