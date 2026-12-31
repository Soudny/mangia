import { describe, expect, it } from 'vitest';
import { planShopping, type PricedItem } from './shopping.js';

const linked = (...eans: string[]) => eans.map((ean) => ({ ean, label: `Product ${ean}` }));

const items: PricedItem[] = [
  { ingredientId: 1, name: 'Pasta', products: linked('P') },
  { ingredientId: 2, name: 'Tomatoes', products: linked('T') },
  { ingredientId: 3, name: 'Cheese', products: linked('C') },
];

const prices = (table: Record<string, Record<string, number>>) =>
  new Map(Object.entries(table).map(([ean, byChain]) => [ean, new Map(Object.entries(byChain))]));

describe('planShopping', () => {
  it('buys each item where it is cheapest within a combination', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { konzum: 200, lidl: 150 }, T: { konzum: 100, lidl: 120 }, C: { konzum: 500, lidl: 400 } }),
      chains: ['konzum', 'lidl'],
      maxStores: 2,
      visitCostCents: 0,
    });
    const best = plans[0]!;
    expect(best.chains).toEqual(['konzum', 'lidl']);
    expect(best.totalCents).toBe(650);
    expect(best.stores.find((s) => s.chain === 'konzum')!.items.map((i) => i.name)).toEqual(['Tomatoes']);
  });

  it('adds a visit cost for each store beyond the first', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { konzum: 200, lidl: 150 }, T: { konzum: 100, lidl: 120 }, C: { konzum: 500, lidl: 400 } }),
      chains: ['konzum', 'lidl'],
      maxStores: 2,
      visitCostCents: 200,
    });
    expect(plans.map((p) => [p.chains.join('+'), p.totalCents])).toEqual([
      ['lidl', 670],
      ['konzum', 800],
      ['konzum+lidl', 850],
    ]);
    expect(plans[2]!.visitCents).toBe(200);
    expect(plans[2]!.itemsCents).toBe(650);
  });

  it('respects maxStores', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { a: 100 }, T: { b: 100 }, C: { c: 100 } }),
      chains: ['a', 'b', 'c'],
      maxStores: 2,
      visitCostCents: 0,
    });
    expect(plans.every((p) => p.chains.length <= 2)).toBe(true);
    const three = planShopping(items, {
      prices: prices({ P: { a: 100 }, T: { b: 100 }, C: { c: 100 } }),
      chains: ['a', 'b', 'c'],
      maxStores: 3,
      visitCostCents: 0,
    });
    expect(three.plans[0]!.chains).toEqual(['a', 'b', 'c']);
    expect(three.plans[0]!.uncovered).toEqual([]);
  });

  it('ranks by fewest uncovered items before price', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { cheap: 50, full: 300 }, T: { cheap: 50, full: 300 }, C: { full: 300 } }),
      chains: ['cheap', 'full'],
      maxStores: 1,
      visitCostCents: 200,
    });
    expect(plans[0]!.chains).toEqual(['full']);
    expect(plans[0]!.uncovered).toEqual([]);
    expect(plans[1]!.chains).toEqual(['cheap']);
    expect(plans[1]!.uncovered).toEqual([{ ingredientId: 3, name: 'Cheese' }]);
  });

  it('drops combinations with a chain that ends up unused', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { a: 100, b: 200 }, T: { a: 100, b: 200 }, C: { a: 100, b: 200 } }),
      chains: ['a', 'b'],
      maxStores: 2,
      visitCostCents: 0,
    });
    expect(plans.map((p) => p.chains.join('+'))).toEqual(['a', 'b']);
  });

  it('ranks fewer stores first on equal totals', () => {
    const { plans } = planShopping(items.slice(0, 2), {
      prices: prices({ P: { a: 100, b: 150 }, T: { a: 150, b: 100 } }),
      chains: ['a', 'b'],
      maxStores: 2,
      visitCostCents: 50,
    });
    expect(plans.map((p) => p.chains.length)).toEqual([1, 1, 2]);
  });

  it('returns the top 3 plus the best single-store plan when it is not among them', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { a: 100, b: 900, c: 900 }, T: { a: 900, b: 100, c: 900 }, C: { a: 900, b: 900, c: 100 } }),
      chains: ['a', 'b', 'c'],
      maxStores: 3,
      visitCostCents: 0,
    });
    expect(plans).toHaveLength(4);
    expect(plans.slice(0, 3).every((p) => p.chains.length > 1)).toBe(true);
    expect(plans[3]).toMatchObject({ chains: ['a'], isSingleStore: true, totalCents: 1900 });
  });

  it('lists ingredients without a linked product as unpriced', () => {
    const result = planShopping([...items, { ingredientId: 4, name: 'Basil', products: [] }], {
      prices: prices({ P: { a: 100 }, T: { a: 100 }, C: { a: 100 } }),
      chains: ['a'],
      maxStores: 1,
      visitCostCents: 200,
    });
    expect(result.unpriced).toEqual([{ ingredientId: 4, name: 'Basil' }]);
    expect(result.plans[0]!.totalCents).toBe(300);
  });

  it('ignores chains the user does not shop at', () => {
    const { plans } = planShopping(items, {
      prices: prices({ P: { a: 100, other: 1 }, T: { a: 100, other: 1 }, C: { a: 100, other: 1 } }),
      chains: ['a'],
      maxStores: 3,
      visitCostCents: 0,
    });
    expect(plans.map((p) => p.chains)).toEqual([['a']]);
  });

  it('handles no prices at all', () => {
    expect(planShopping(items, { prices: new Map(), chains: ['a'], maxStores: 2, visitCostCents: 0 }).plans).toEqual([]);
    expect(planShopping([], { prices: new Map(), chains: ['a'], maxStores: 2, visitCostCents: 0 })).toEqual({ plans: [], unpriced: [] });
  });

  describe('with alternatives', () => {
    const cheese: PricedItem = { ingredientId: 3, name: 'Cheese', products: linked('GOUDA', 'EDAM') };

    it('buys the preferred product where a store has it, even when an alternative is cheaper', () => {
      const { plans } = planShopping([cheese], {
        prices: prices({ GOUDA: { konzum: 500 }, EDAM: { konzum: 300 } }),
        chains: ['konzum'],
        maxStores: 1,
        visitCostCents: 0,
      });

      expect(plans[0]!.stores[0]!.items).toEqual([
        {
          ingredientId: 3,
          name: 'Cheese',
          cents: 500,
          productLabel: 'Product GOUDA',
          preferredLabel: null,
          category: null,
          swapReason: null,
          avoidFor: [],
        },
      ]);
    });

    it('buys an alternative at a store without the preferred product, and says what it stands in for', () => {
      const { plans } = planShopping([cheese], {
        prices: prices({ GOUDA: { konzum: 500 }, EDAM: { lidl: 300 } }),
        chains: ['konzum', 'lidl'],
        maxStores: 1,
        visitCostCents: 0,
      });

      const atLidl = plans.find((plan) => plan.chains.join(',') === 'lidl');
      expect(atLidl?.uncovered).toEqual([]);
      expect(atLidl?.stores[0]!.items[0]).toMatchObject({
        productLabel: 'Product EDAM',
        preferredLabel: 'Product GOUDA',
        category: null,
        swapReason: 'notSold',
        cents: 300,
      });
    });

    it('takes alternatives in the cook’s order', () => {
      const { plans } = planShopping([{ ...cheese, products: linked('GOUDA', 'EDAM', 'BRIE') }], {
        prices: prices({ EDAM: { lidl: 400 }, BRIE: { lidl: 200 } }),
        chains: ['lidl'],
        maxStores: 1,
        visitCostCents: 0,
      });

      expect(plans[0]!.stores[0]!.items[0]).toMatchObject({ productLabel: 'Product EDAM', preferredLabel: 'Product GOUDA' });
    });

    it('passes over a product to avoid in a dish of the plan, and says why', () => {
      const avoid = [{ ean: 'GOUDA', dishNames: ['Lasagne'] }];
      const { plans } = planShopping([{ ...cheese, avoid }], {
        prices: prices({ GOUDA: { konzum: 300 }, EDAM: { konzum: 500 } }),
        chains: ['konzum'],
        maxStores: 1,
        visitCostCents: 0,
      });

      expect(plans[0]!.stores[0]!.items[0]).toMatchObject({
        productLabel: 'Product EDAM',
        preferredLabel: 'Product GOUDA',
        category: null,
        swapReason: 'avoided',
        avoidFor: [],
      });
    });

    it('buys a product to avoid when nothing else is at hand, and warns of it', () => {
      const avoid = [{ ean: 'GOUDA', dishNames: ['Lasagne'] }];
      const { plans } = planShopping([{ ...cheese, avoid }], {
        prices: prices({ GOUDA: { konzum: 300 } }),
        chains: ['konzum'],
        maxStores: 1,
        visitCostCents: 0,
      });

      expect(plans[0]!.stores[0]!.items[0]).toMatchObject({ productLabel: 'Product GOUDA', swapReason: null, avoidFor: ['Lasagne'] });
    });
  });
});
