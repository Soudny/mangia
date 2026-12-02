import { describe, expect, it } from 'vitest';
import { translate } from '@/shared/i18n/translate';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import type { ShoppingPlan, ShoppingPlanResult } from '@mangia/contracts/plan';
import { clampDishCount } from './dish-count';
import { parseMenuId } from './menu-param';
import { pantryIngredients, pantryVersion, staples } from './pantry-ingredients';
import { problemText } from './problem-text';
import { isSameRequest } from './same-request';
import { toShoppingQuery } from './shopping-query';
import { isCheapestPlan, planKey, shoppingResultView } from './shopping-result-view';
import { toggleId, toggleInSet } from './toggle-id';

const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) => translate('en', key, params);

const ingredient = (id: number, name: string, isStaple = false): IngredientListItem => ({
  id,
  name,
  isStaple,
  productEan: null,
  productLabel: null,
  usageCount: 0,
});

const plan = (chains: string[], totalCents: number, uncovered = 0): ShoppingPlan => ({
  chains,
  stores: [],
  uncovered: Array.from({ length: uncovered }, (_, index) => ({ ingredientId: index + 1, name: 'x' })),
  itemsCents: totalCents,
  visitCents: 0,
  totalCents,
  isSingleStore: false,
});

const result = (overrides: Partial<ShoppingPlanResult>): ShoppingPlanResult => ({
  plans: [],
  toBuy: [{ type: 'ingredient', id: 1, name: 'Basil' }],
  unpriced: [],
  chainsUsed: ['konzum'],
  isUsingAllChains: false,
  note: null,
  problems: [],
  ...overrides,
});

describe('problemText', () => {
  it('names the dish and slot that cannot be resolved', () => {
    expect(problemText(t, { code: 'noUsableOption', dishName: 'Pasta', slotName: 'Cheese' })).toBe(
      '“Cheese” in Pasta has no usable options.',
    );
    expect(problemText(t, { code: 'loop', dishName: 'Stock' })).toBe('Stock contains itself.');
  });
});

describe('toggles', () => {
  it('adds and removes ids', () => {
    expect(toggleId([1, 2], 2)).toEqual([1]);
    expect(toggleId([1], 3)).toEqual([1, 3]);
    expect([...toggleInSet(new Set([1]), 1)]).toEqual([]);
    expect([...toggleInSet(new Set([1]), 2)]).toEqual([1, 2]);
  });
});

describe('inputs', () => {
  it('reads the menu id from the search params', () => {
    expect(parseMenuId('4')).toBe(4);
    expect(parseMenuId(null)).toBeUndefined();
    expect(parseMenuId('abc')).toBeUndefined();
  });

  it('keeps the dish count between 1 and 20', () => {
    expect(clampDishCount('0')).toBe(1);
    expect(clampDishCount('35')).toBe(20);
    expect(clampDishCount('')).toBe(1);
    expect(clampDishCount('5')).toBe(5);
  });

  it('builds the shopping query, falling back to the default visit cost', () => {
    expect(toShoppingQuery([2, 3], 1, '1,50')).toEqual({ dishIds: [2, 3], maxStores: 1, visitCostCents: 150 });
    expect(toShoppingQuery([2], 2, 'abc').visitCostCents).toBe(200);
    expect(isSameRequest(null, { n: 1 })).toBe(false);
    expect(isSameRequest({ n: 1 }, { n: 1 })).toBe(true);
  });
});

describe('pantry ingredients', () => {
  const list = [ingredient(1, 'Salt', true), ingredient(2, 'Tomatoes'), ingredient(3, 'Basil')];

  it('lists non-staples by name, filtered', () => {
    expect(pantryIngredients(list, '').map((item) => item.name)).toEqual(['Basil', 'Tomatoes']);
    expect(pantryIngredients(list, ' TOM').map((item) => item.name)).toEqual(['Tomatoes']);
    expect(staples(list).map((item) => item.name)).toEqual(['Salt']);
  });

  it('identifies a pantry regardless of order', () => {
    expect(pantryVersion({ ingredientIds: [3, 1], componentIds: [] })).toBe(pantryVersion({ ingredientIds: [1, 3], componentIds: [] }));
  });
});

describe('shopping result view', () => {
  it('lists what to buy when prices are not available', () => {
    expect(shoppingResultView(result({ note: 'unavailable' }))).toEqual({ isPriced: false, shouldListToBuy: true, hasNoPlans: false });
  });

  it('says no plans were found when linked items have no prices', () => {
    expect(shoppingResultView(result({}))).toEqual({ isPriced: true, shouldListToBuy: true, hasNoPlans: true });
    expect(shoppingResultView(result({ unpriced: [{ ingredientId: 1, name: 'Basil' }] })).hasNoPlans).toBe(false);
  });

  it('marks the cheapest plan among those covering as much as the best', () => {
    const plans = [plan(['a'], 500), plan(['b'], 400, 1)];
    expect(isCheapestPlan(plans[0]!, plans)).toBe(false);
    expect(isCheapestPlan(plans[1]!, plans)).toBe(false);
    expect(isCheapestPlan(plans[0]!, [plans[0]!])).toBe(true);
    expect(planKey({ ...plans[0]!, isSingleStore: true })).toBe('a-single');
  });
});
