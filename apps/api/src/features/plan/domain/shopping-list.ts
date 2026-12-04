import { ingredientNames } from '@mangia/contracts/ingredients';
import type { ShoppingAmount, ShoppingListItem } from '@mangia/contracts/plan';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import type { IngredientNeed } from './shopping-needs.js';
import type { PricedItem } from './shopping.js';

const roundAmount = (quantity: number) => Math.round(quantity * 100) / 100;

const toAmounts = (amounts: ReadonlyMap<string, number>): ShoppingAmount[] =>
  [...amounts].map(([unit, quantity]) => ({ quantity: roundAmount(quantity), unit: unit === '' ? null : unit }));

/** Staples start at home and everything else to buy, unless the cook said otherwise for this plan. */
export const hasAtHome = (isStaple: boolean, override: boolean | undefined): boolean => override ?? isStaple;

export function toShoppingList(
  graph: CookbookGraph,
  needs: ReadonlyMap<number, IngredientNeed>,
  atHome: ReadonlyMap<number, boolean>,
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
          otherNames: ingredientNames(ingredient).slice(1),
          isStaple: ingredient.isStaple,
          hasAtHome: hasAtHome(ingredient.isStaple, atHome.get(ingredient.id)),
          amounts: toAmounts(need.amounts),
          hasUnmeasured: need.hasUnmeasured,
          usedBy: [...need.usedBy].map(dishName),
          neededAheadMinutes: need.neededAheadMinutes,
          productEan: ingredient.productEan,
          productLabel: ingredient.productLabel ?? null,
        },
      ];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The items the plan buys, ready to price. */
export const itemsToBuy = (items: readonly ShoppingListItem[]): PricedItem[] =>
  items
    .filter((item) => !item.hasAtHome)
    .map(({ ingredientId, name, productEan, productLabel }) => ({ ingredientId, name, ean: productEan, productLabel }));
