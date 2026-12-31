import { ingredientNames } from '@mangia/contracts/ingredients';
import type { ProductForDishes, ShoppingAmount, ShoppingListItem } from '@mangia/contracts/plan';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import type { DishVerdicts, JudgedProducts } from '../../../shared/product-verdicts/latest-verdicts.js';
import type { IngredientNeed } from './shopping-needs.js';
import type { PricedItem } from './shopping.js';

const roundAmount = (quantity: number) => Math.round(quantity * 100) / 100;

const toAmounts = (amounts: ReadonlyMap<string, number>): ShoppingAmount[] =>
  [...amounts].map(([unit, quantity]) => ({ quantity: roundAmount(quantity), unit: unit === '' ? null : unit }));

/** Staples start at home and everything else to buy, unless the cook said otherwise for this plan. */
export const hasAtHome = (isStaple: boolean, override: boolean | undefined): boolean => override ?? isStaple;

/** The products given a verdict for an ingredient in the dishes of the plan that use it, and in which. */
function judgedIn(judged: JudgedProducts, need: IngredientNeed, dishName: (id: number) => string): ProductForDishes[] {
  return [...(judged.get(need.ingredientId) ?? new Map<string, { label: string; dishIds: number[] }>())].flatMap(
    ([ean, { label, dishIds }]) => {
      const inPlan = dishIds.filter((id) => need.usedBy.has(id));
      return inPlan.length > 0 ? [{ ean, label, dishNames: inPlan.map(dishName) }] : [];
    },
  );
}

const NO_VERDICTS: DishVerdicts = { avoid: new Map(), good: new Map() };

export function toShoppingList(
  graph: CookbookGraph,
  needs: ReadonlyMap<number, IngredientNeed>,
  atHome: ReadonlyMap<number, boolean>,
  verdicts: DishVerdicts = NO_VERDICTS,
): ShoppingListItem[] {
  const dishName = (id: number) => graph.dishes.get(id)?.name ?? '?';
  return [...needs.values()]
    .flatMap((need): ShoppingListItem[] => {
      const ingredient = graph.ingredients.get(need.ingredientId);
      if (!ingredient) return [];
      return [
        {
          ingredientId: ingredient.id,
          name: ingredient.name,
          searchNames: ingredientNames(ingredient),
          isStaple: ingredient.isStaple,
          category: ingredient.category ?? null,
          hasAtHome: hasAtHome(ingredient.isStaple, atHome.get(ingredient.id)),
          amounts: toAmounts(need.amounts),
          hasUnmeasured: need.hasUnmeasured,
          usedBy: [...need.usedBy].map(dishName),
          neededAheadMinutes: need.neededAheadMinutes,
          products: ingredient.products,
          avoid: judgedIn(verdicts.avoid, need, dishName),
          worksWell: judgedIn(verdicts.good, need, dishName),
        },
      ];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The items the plan buys, ready to price. */
export const itemsToBuy = (items: readonly ShoppingListItem[]): PricedItem[] =>
  items
    .filter((item) => !item.hasAtHome)
    .map(({ ingredientId, name, category, products, avoid }) => ({ ingredientId, name, category, products, avoid }));
