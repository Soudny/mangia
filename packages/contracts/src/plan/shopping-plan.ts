import { z } from 'zod';
import { Id } from '../common/index.js';
import { NamedRef } from '../cookbook/index.js';
import { ResolveProblem } from './suggestions.js';

export const DEFAULT_VISIT_COST_CENTS = 200;

const commaSeparatedIds = z.preprocess(
  (value) => (typeof value === 'string' ? value.split(',').filter(Boolean) : value),
  z
    .array(Id)
    .min(1)
    .max(50)
    .transform((ids) => [...new Set(ids)]),
);

export const GetShoppingPlanQuery = z.object({
  dishIds: commaSeparatedIds,
  maxStores: z.coerce.number().int().min(1).max(3).default(2),
  visitCostCents: z.coerce.number().int().min(0).max(10_000).default(DEFAULT_VISIT_COST_CENTS),
});
export type GetShoppingPlanQuery = z.infer<typeof GetShoppingPlanQuery>;

export const PlanItem = z.object({ ingredientId: Id, name: z.string(), cents: z.number().int(), productLabel: z.string().nullable() });
export type PlanItem = z.infer<typeof PlanItem>;

export const UnpricedIngredient = z.object({ ingredientId: Id, name: z.string() });
export type UnpricedIngredient = z.infer<typeof UnpricedIngredient>;

export const ShoppingPlan = z.object({
  chains: z.array(z.string()),
  stores: z.array(z.object({ chain: z.string(), items: z.array(PlanItem), subtotalCents: z.number().int() })),
  uncovered: z.array(UnpricedIngredient),
  itemsCents: z.number().int(),
  visitCents: z.number().int(),
  totalCents: z.number().int(),
  isSingleStore: z.boolean(),
});
export type ShoppingPlan = z.infer<typeof ShoppingPlan>;

export const SHOPPING_NOTES = ['notConfigured', 'unavailable', 'somePricesMissing'] as const;
export const ShoppingNote = z.enum(SHOPPING_NOTES);
export type ShoppingNote = z.infer<typeof ShoppingNote>;

export const ShoppingPlanResult = z.object({
  plans: z.array(ShoppingPlan),
  toBuy: z.array(NamedRef),
  unpriced: z.array(UnpricedIngredient),
  chainsUsed: z.array(z.string()),
  isUsingAllChains: z.boolean(),
  note: ShoppingNote.nullable(),
  problems: z.array(ResolveProblem),
});
export type ShoppingPlanResult = z.infer<typeof ShoppingPlanResult>;
