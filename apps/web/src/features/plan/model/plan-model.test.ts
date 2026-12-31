import { describe, expect, it } from 'vitest';
import { translate } from '@/shared/i18n/translate';
import type { ShoppingListItem, StorePlan, StorePlansResult } from '@mangia/contracts/plan';
import { byCourse, courseFilters } from './course-filter';
import { clampDishCount } from './dish-count';
import { clampPortions, picksFor, togglePick, withPortions, withVersion } from './dish-picks';
import { parseMenuId } from './menu-param';
import { problemText } from './problem-text';
import { isSameRequest } from './same-request';
import { amountsText, splitItems, toBuyCount } from './shopping-list';
import { isCheapestPlan, planKey, shoppingResultView } from './shopping-result-view';

const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) => translate('en', key, params);

const plan = (chains: string[], totalCents: number, uncovered = 0): StorePlan => ({
  chains,
  stores: [],
  uncovered: Array.from({ length: uncovered }, (_, index) => ({ ingredientId: index + 1, name: 'x' })),
  itemsCents: totalCents,
  visitCents: 0,
  totalCents,
  isSingleStore: false,
});

const result = (overrides: Partial<StorePlansResult>): StorePlansResult => ({
  plans: [],
  toBuyCount: 1,
  unpriced: [],
  note: null,
  ...overrides,
});

const item = (name: string, overrides: Partial<ShoppingListItem> = {}): ShoppingListItem => ({
  ingredientId: name.length,
  name,
  searchNames: [name],
  isStaple: false,
  category: null,
  hasAtHome: false,
  amounts: [],
  hasUnmeasured: false,
  usedBy: [],
  neededAheadMinutes: 0,
  products: [],
  avoid: [],
  worksWell: [],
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
    expect(isSameRequest(null, { n: 1 })).toBe(false);
    expect(isSameRequest({ n: 1 }, { n: 1 })).toBe(true);
  });
});

describe('dish picks', () => {
  it('starts a dish at what its recipe serves, else two portions, and toggles it off again', () => {
    const picked = togglePick(togglePick([], 1, 4), 2, null);
    expect(picked).toEqual([
      { dishId: 1, portions: 4, versionId: null },
      { dishId: 2, portions: 2, versionId: null },
    ]);
    expect(togglePick(picked, 1, 4)).toEqual([{ dishId: 2, portions: 2, versionId: null }]);
  });

  it('keeps portions between 1 and 100 and keeps them when the picks are replaced', () => {
    expect(clampPortions(0)).toBe(1);
    expect(clampPortions(500)).toBe(100);
    expect(clampPortions(Number.NaN)).toBe(1);
    const picked = withPortions([{ dishId: 1, portions: 2, versionId: 9 }], 1, 6);
    expect(picksFor([3, 1], picked, () => 4)).toEqual([
      { dishId: 3, portions: 4, versionId: null },
      { dishId: 1, portions: 6, versionId: 9 },
    ]);
  });

  it('cooks a picked dish as the version chosen for it', () => {
    expect(withVersion([{ dishId: 1, portions: 2, versionId: null }], 1, 7)).toEqual([{ dishId: 1, portions: 2, versionId: 7 }]);
  });
});

describe('course filter', () => {
  const dishes = [
    { id: 1, course: 'dessert' as const },
    { id: 2, course: null },
    { id: 3, course: 'main' as const },
  ];

  it('offers the courses present in menu order, then the dishes without one', () => {
    expect(courseFilters(dishes)).toEqual(['all', 'main', 'dessert', 'other']);
  });

  it('groups what the filter shows by course', () => {
    expect(byCourse(dishes, 'all').map((group) => group.course)).toEqual(['main', 'dessert', null]);
    expect(byCourse(dishes, 'other')).toEqual([{ course: null, items: [dishes[1]] }]);
  });
});

describe('shopping list', () => {
  it('puts staples at home apart, and counts what is still to buy', () => {
    const items = [item('Salt', { isStaple: true, hasAtHome: true }), item('Basil'), item('Oil', { isStaple: true, hasAtHome: false })];
    const { toBuy, staples } = splitItems(items);
    // One that ran out is bought with the rest.
    expect(toBuy.map((entry) => entry.name)).toEqual(['Basil', 'Oil']);
    expect(staples.map((entry) => entry.name)).toEqual(['Salt']);
    expect(toBuyCount(items)).toBe(2);
  });

  it('writes amounts with their units, and "some" when a recipe does not say', () => {
    expect(
      amountsText(t, {
        amounts: [
          { quantity: 400, unit: 'g' },
          { quantity: 1.5, unit: null },
        ],
        hasUnmeasured: true,
      }),
    ).toBe('400 g + 1,5 + some');
  });
});

describe('shopping result view', () => {
  it('is not priced without prices', () => {
    expect(shoppingResultView(result({ note: 'unavailable' }))).toEqual({ isPriced: false, hasNoPlans: false });
  });

  it('says no plans were found when linked items have no prices', () => {
    expect(shoppingResultView(result({})).hasNoPlans).toBe(true);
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
