import { z } from 'zod';
import { ChainCode } from '../chains/index.js';
import { Id, IsoDateTime } from '../common/index.js';
import { Course } from '../cookbook/index.js';
import { AheadComponent } from '../dishes/index.js';
import { ChoiceMade, ResolveProblem } from './suggestions.js';

export const MAX_PORTIONS = 100;

const PlanName = z.string().trim().min(1).max(120);

export const PlannedDishInput = z.object({ dishId: Id, portions: z.coerce.number().int().min(1).max(MAX_PORTIONS) });
export type PlannedDishInput = z.infer<typeof PlannedDishInput>;

/** Starts a shopping plan for the dishes the cook picked, each for so many portions. Its stores start as the cook's. */
export const CreateShoppingPlanCommand = z.object({
  name: PlanName.optional(),
  dishes: z
    .array(PlannedDishInput)
    .min(1)
    .max(30)
    .refine((dishes) => new Set(dishes.map((dish) => dish.dishId)).size === dishes.length, { error: 'Each dish once' }),
});
export type CreateShoppingPlanCommand = z.infer<typeof CreateShoppingPlanCommand>;

export const UpdateShoppingPlanCommand = z.object({
  name: PlanName.optional(),
  chains: z
    .array(ChainCode)
    .min(1)
    .max(50)
    .transform((chains) => [...new Set(chains)])
    .optional(),
});
export type UpdateShoppingPlanCommand = z.infer<typeof UpdateShoppingPlanCommand>;

/** Says whether the cook already has an item at home, so the plan does not buy it. */
export const SetItemAtHomeCommand = z.object({ hasAtHome: z.boolean() });
export type SetItemAtHomeCommand = z.infer<typeof SetItemAtHomeCommand>;

export const PlanItemParams = z.object({ id: Id, ingredientId: Id });
export type PlanItemParams = z.infer<typeof PlanItemParams>;

export const ShoppingPlanListItem = z.object({
  id: Id,
  name: z.string(),
  createdAt: IsoDateTime,
  dishNames: z.array(z.string()),
});
export type ShoppingPlanListItem = z.infer<typeof ShoppingPlanListItem>;

/** An amount the recipes call for; a null unit is a plain count. */
export const ShoppingAmount = z.object({ quantity: z.number(), unit: z.string().nullable() });
export type ShoppingAmount = z.infer<typeof ShoppingAmount>;

export const ShoppingListItem = z.object({
  ingredientId: Id,
  name: z.string(),
  isStaple: z.boolean(),
  /** Staples start at home and everything else to buy; the cook can flip either. */
  hasAtHome: z.boolean(),
  /** What the picked dishes need of it, scaled to their portions, summed per unit. */
  amounts: z.array(ShoppingAmount),
  /** True when some recipe uses it without saying how much. */
  hasUnmeasured: z.boolean(),
  usedBy: z.array(z.string()),
  /** How long before serving the earliest recipe that uses it is started: it has to be bought by then. */
  neededAheadMinutes: z.number().int(),
  productEan: z.string().nullable(),
  productLabel: z.string().nullable(),
});
export type ShoppingListItem = z.infer<typeof ShoppingListItem>;

export const PlannedDish = z.object({
  id: Id,
  name: z.string(),
  course: Course.nullable(),
  portions: z.number().int(),
  /** How many the recipe serves; amounts scale from it. Null when the recipe does not say. */
  servings: z.number().int().nullable(),
  /** How long before serving to start it, components included. */
  leadMinutes: z.number().int(),
  /** The components it needs started ahead, slowest first. */
  aheadComponents: z.array(AheadComponent),
});
export type PlannedDish = z.infer<typeof PlannedDish>;

export const ShoppingPlanDetails = z.object({
  id: Id,
  name: z.string(),
  createdAt: IsoDateTime,
  chains: z.array(z.string()),
  dishes: z.array(PlannedDish),
  items: z.array(ShoppingListItem),
  choices: z.array(ChoiceMade),
  problems: z.array(ResolveProblem),
});
export type ShoppingPlanDetails = z.infer<typeof ShoppingPlanDetails>;
