import { z } from 'zod';
import { Id } from '../common/index.js';
import { Course, NamedRef, Tier } from '../cookbook/index.js';

export const GetSuggestionsQuery = z.object({ menuId: Id.optional() });
export type GetSuggestionsQuery = z.infer<typeof GetSuggestionsQuery>;

export const SuggestMenuQuery = z.object({
  n: z.coerce.number().int().min(1).max(20).default(3),
  menuId: Id.optional(),
});
export type SuggestMenuQuery = z.infer<typeof SuggestMenuQuery>;

export const PROBLEM_CODES = ['noMainVersion', 'loop', 'noUsableOption'] as const;
export const ProblemCode = z.enum(PROBLEM_CODES);
export type ProblemCode = z.infer<typeof ProblemCode>;

export const ResolveProblem = z.object({ code: ProblemCode, dishName: z.string(), slotName: z.string().optional() });
export type ResolveProblem = z.infer<typeof ResolveProblem>;

export const ChoiceMade = z.object({ slotName: z.string(), ref: NamedRef, tier: Tier, via: z.string().nullable() });
export type ChoiceMade = z.infer<typeof ChoiceMade>;

export const DishSuggestion = z.object({
  id: Id,
  name: z.string(),
  course: Course.nullable(),
  /** How many the main version serves, or null when it does not say. */
  servings: z.number().int().nullable(),
  /** True when only staples are needed: nothing to buy. */
  isCookable: z.boolean(),
  missing: z.array(NamedRef),
  quality: Tier,
  choices: z.array(ChoiceMade),
  problem: ResolveProblem.nullable(),
  /** How long before serving to start it, components included; 0 when it is all done at once. */
  leadMinutes: z.number().int(),
  /** Its versions, oldest first, to pick which to cook; the main one is the default. */
  versions: z.array(z.object({ id: Id, name: z.string(), isMain: z.boolean() })),
});
export type DishSuggestion = z.infer<typeof DishSuggestion>;

export const Suggestions = z.object({ dishes: z.array(DishSuggestion) });
export type Suggestions = z.infer<typeof Suggestions>;

export const MenuSuggestion = z.object({
  picks: z.array(z.object({ id: Id, name: z.string(), quality: Tier, newToBuy: z.array(NamedRef) })),
  toBuy: z.array(NamedRef),
});
export type MenuSuggestion = z.infer<typeof MenuSuggestion>;
