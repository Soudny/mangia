import { z } from 'zod';
import { Id } from '../common/index.js';
import { Product } from '../prices/index.js';

export const DEFAULT_VISIT_COST_CENTS = 200;

/** How to compare a shopping plan's stores: at most how many to visit, and what an extra stop must save. */
export const GetStorePlansQuery = z.object({
  maxStores: z.coerce.number().int().min(1).max(3).default(2),
  visitCostCents: z.coerce.number().int().min(0).max(10_000).default(DEFAULT_VISIT_COST_CENTS),
});
export type GetStorePlansQuery = z.infer<typeof GetStorePlansQuery>;

export const PlanItem = z.object({ ingredientId: Id, name: z.string(), cents: z.number().int(), productLabel: z.string().nullable() });
export type PlanItem = z.infer<typeof PlanItem>;

export const UnpricedIngredient = z.object({ ingredientId: Id, name: z.string() });
export type UnpricedIngredient = z.infer<typeof UnpricedIngredient>;

/** One way to shop: which stores to visit and what to buy where. */
export const StorePlan = z.object({
  chains: z.array(z.string()),
  stores: z.array(z.object({ chain: z.string(), items: z.array(PlanItem), subtotalCents: z.number().int() })),
  uncovered: z.array(UnpricedIngredient),
  itemsCents: z.number().int(),
  visitCents: z.number().int(),
  totalCents: z.number().int(),
  isSingleStore: z.boolean(),
});
export type StorePlan = z.infer<typeof StorePlan>;

export const SHOPPING_NOTES = ['notConfigured', 'unavailable', 'somePricesMissing'] as const;
export const ShoppingNote = z.enum(SHOPPING_NOTES);
export type ShoppingNote = z.infer<typeof ShoppingNote>;

export const StorePlansResult = z.object({
  plans: z.array(StorePlan),
  /** How many items the plans price: the plan's items not at home. */
  toBuyCount: z.number().int(),
  unpriced: z.array(UnpricedIngredient),
  note: ShoppingNote.nullable(),
});
export type StorePlansResult = z.infer<typeof StorePlansResult>;

/** What a shopping plan's item could be bought as at the plan's stores: its linked product and similar ones. */
export const ItemOptions = z.object({
  product: Product.nullable(),
  alternatives: z.array(Product),
  note: ShoppingNote.nullable(),
});
export type ItemOptions = z.infer<typeof ItemOptions>;
