import { z } from 'zod';
import { idSchema, type NamedRef, type Ref, type Tier } from './cookbook.js';

export const pantrySchema = z.object({
  ingredientIds: z.array(idSchema).max(5000).transform((ids) => [...new Set(ids)]),
  componentIds: z.array(idSchema).max(5000).transform((ids) => [...new Set(ids)]),
});
export type PantryInput = z.infer<typeof pantrySchema>;

export interface PantryView {
  ingredientIds: number[];
  componentIds: number[];
}

export const suggestionsQuerySchema = z.object({ menuId: idSchema.optional() });

export const menuSuggestionQuerySchema = z.object({
  n: z.coerce.number().int().min(1).max(20).default(3),
  menuId: idSchema.optional(),
});

export const DEFAULT_VISIT_COST_CENTS = 200;

export const shoppingPlanSchema = z.object({
  dishIds: z.array(idSchema).min(1).max(50).transform((ids) => [...new Set(ids)]),
  maxStores: z.coerce.number().int().min(1).max(3).default(2),
  visitCostCents: z.coerce.number().int().min(0).max(10_000).default(DEFAULT_VISIT_COST_CENTS),
});
export type ShoppingPlanInput = z.infer<typeof shoppingPlanSchema>;

export type ProblemCode = 'noMainVersion' | 'loop' | 'noUsableOption';

export interface ResolveProblem {
  code: ProblemCode;
  dishName: string;
  slotName?: string;
}

export interface ChoiceMade {
  slotName: string;
  ref: NamedRef;
  tier: Tier;
  /** Component the choice belongs to, when it is nested. */
  via: string | null;
}

export interface DishSuggestion {
  id: number;
  name: string;
  cookable: boolean;
  missing: NamedRef[];
  quality: Tier;
  choices: ChoiceMade[];
  problem: ResolveProblem | null;
}

export interface UnlockHint {
  ingredient: NamedRef;
  unlocks: { id: number; name: string }[];
}

export interface Suggestions {
  dishes: DishSuggestion[];
  hints: UnlockHint[];
}

export interface MenuSuggestion {
  picks: { id: number; name: string; quality: Tier; newToBuy: NamedRef[] }[];
  toBuy: NamedRef[];
}

export interface PlanItem {
  ingredientId: number;
  name: string;
  cents: number;
  productLabel: string | null;
}

export interface ShoppingPlan {
  chains: string[];
  stores: { chain: string; items: PlanItem[]; subtotalCents: number }[];
  uncovered: { ingredientId: number; name: string }[];
  itemsCents: number;
  visitCents: number;
  totalCents: number;
  /** The best plan that uses one store, flagged when it was added outside the top 3. */
  singleStore: boolean;
}

export type ShoppingNote = 'notConfigured' | 'unavailable' | 'somePricesMissing';

export interface ShoppingPlanResult {
  plans: ShoppingPlan[];
  toBuy: NamedRef[];
  /** Ingredients with no linked store product. */
  unpriced: { ingredientId: number; name: string }[];
  chainsUsed: string[];
  usingAllChains: boolean;
  note: ShoppingNote | null;
  /** Dishes that could not be resolved (no main version, loops…). */
  problems: ResolveProblem[];
}

export type { Ref };
