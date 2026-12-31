import { z } from 'zod';
import { ChainCode } from '../chains/index.js';
import { Id, IsoDateTime } from '../common/index.js';
import { Course } from '../cookbook/index.js';
import { AheadComponent } from '../dishes/index.js';
import { IngredientCategory, LinkedProduct } from '../ingredients/index.js';
import { ChoiceMade, ResolveProblem } from './suggestions.js';

export const MAX_PORTIONS = 100;

const PlanName = z.string().trim().min(1).max(120);

export const PlannedDishInput = z.object({
  dishId: Id,
  portions: z.coerce.number().int().min(1).max(MAX_PORTIONS),
  /** The version to cook; left out or null for the dish's main one. */
  versionId: Id.nullish().transform((id) => id ?? null),
});
export type PlannedDishInput = z.output<typeof PlannedDishInput>;

/** Starts a cooking plan for the dishes the cook picked, each for so many portions. Its stores start as the cook's. */
export const CreateCookingPlanCommand = z.object({
  name: PlanName.optional(),
  dishes: z
    .array(PlannedDishInput)
    .min(1)
    .max(30)
    .refine((dishes) => new Set(dishes.map((dish) => dish.dishId)).size === dishes.length, { error: 'Each dish once' }),
});
export type CreateCookingPlanCommand = z.infer<typeof CreateCookingPlanCommand>;

export const UpdateCookingPlanCommand = z.object({
  name: PlanName.optional(),
  /** Puts it away, or back with the plans in use. */
  isArchived: z.boolean().optional(),
  chains: z
    .array(ChainCode)
    .min(1)
    .max(50)
    .transform((chains) => [...new Set(chains)])
    .optional(),
});
export type UpdateCookingPlanCommand = z.infer<typeof UpdateCookingPlanCommand>;

/** Says whether the cook already has an item at home, so the plan does not buy it. */
export const SetItemAtHomeCommand = z.object({ hasAtHome: z.boolean() });
export type SetItemAtHomeCommand = z.infer<typeof SetItemAtHomeCommand>;

/** Ticks a timeline task off as done, or back to do. */
export const SetTaskDoneCommand = z.object({ isDone: z.boolean() });
export type SetTaskDoneCommand = z.infer<typeof SetTaskDoneCommand>;

export const PlanTaskParams = z.object({
  id: Id,
  key: z
    .string()
    .max(40)
    .regex(/^[a-z0-9:-]+$/),
});
export type PlanTaskParams = z.infer<typeof PlanTaskParams>;

/** Says whether the cook has a component premade in the freezer, so the plan neither makes it nor shops for it. */
export const SetComponentFrozenCommand = z.object({ isFrozen: z.boolean() });
export type SetComponentFrozenCommand = z.infer<typeof SetComponentFrozenCommand>;

export const PlanComponentParams = z.object({ id: Id, componentId: Id });
export type PlanComponentParams = z.infer<typeof PlanComponentParams>;

export const PlanItemParams = z.object({ id: Id, ingredientId: Id });
export type PlanItemParams = z.infer<typeof PlanItemParams>;

export const CookingPlanListItem = z.object({
  id: Id,
  name: z.string(),
  createdAt: IsoDateTime,
  isArchived: z.boolean(),
  dishNames: z.array(z.string()),
  /** How many it is cooked for: the fewest and most portions of its dishes (the same when they agree). */
  portions: z.object({ min: z.number().int(), max: z.number().int() }),
  /** Over how many days it is done, cook day included. */
  dayCount: z.number().int(),
  /** Its timeline's tasks, shopping included, and how many are ticked off. */
  taskCount: z.number().int(),
  doneCount: z.number().int(),
});
export type CookingPlanListItem = z.infer<typeof CookingPlanListItem>;

/** An amount the recipes call for; a null unit is a plain count. */
export const ShoppingAmount = z.object({ quantity: z.number(), unit: z.string().nullable() });
export type ShoppingAmount = z.infer<typeof ShoppingAmount>;

/** A product the cook's reviews judged one way (to avoid, or working well) in some of the plan's dishes, and which. */
export const ProductForDishes = z.object({ ean: z.string(), label: z.string(), dishNames: z.array(z.string()) });
export type ProductForDishes = z.infer<typeof ProductForDishes>;

export const ShoppingListItem = z.object({
  ingredientId: Id,
  name: z.string(),
  /** The names to look for it by in stores, Croatian first: stores may label it either way. */
  searchNames: z.array(z.string()),
  isStaple: z.boolean(),
  /** Where in the store it is found; null until worked out. */
  category: IngredientCategory.nullable(),
  /** Staples start at home and everything else to buy; the cook can flip either. */
  hasAtHome: z.boolean(),
  /** What the picked dishes need of it, scaled to their portions, summed per unit. */
  amounts: z.array(ShoppingAmount),
  /** True when some recipe uses it without saying how much. */
  hasUnmeasured: z.boolean(),
  usedBy: z.array(z.string()),
  /** How long before serving the earliest recipe that uses it is started: it has to be bought by then. */
  neededAheadMinutes: z.number().int(),
  /** The store products it is bought as: the one the cook prefers first, then alternatives. */
  products: z.array(LinkedProduct),
  /** Products the cook said to avoid in a dish of this plan that uses it, and in which. */
  avoid: z.array(ProductForDishes),
  /** Products the cook said work well in a dish of this plan that uses it: a hint, the choice stays theirs. */
  worksWell: z.array(ProductForDishes),
});
export type ShoppingListItem = z.infer<typeof ShoppingListItem>;

export const PlannedDish = z.object({
  id: Id,
  name: z.string(),
  course: Course.nullable(),
  portions: z.number().int(),
  /** How many the recipe serves; amounts scale from it. Null when the recipe does not say. */
  servings: z.number().int().nullable(),
  /** The version cooked: the one picked for the plan, or the dish's main one. */
  versionId: Id.nullable(),
  versionName: z.string().nullable(),
  /** How long before serving to start it, components included. */
  leadMinutes: z.number().int(),
  /** The components it needs started ahead, slowest first. */
  aheadComponents: z.array(AheadComponent),
});
export type PlannedDish = z.infer<typeof PlannedDish>;

export const PLAN_TASK_KINDS = ['shop', 'cook'] as const;
export const PlanTaskKind = z.enum(PLAN_TASK_KINDS);
export type PlanTaskKind = z.infer<typeof PlanTaskKind>;

/**
 * One thing to do on the way to the meal, at so many minutes before serving: the shopping, or one session of a
 * recipe's method (its steps up to a wait, then the wait before the next session).
 */
export const PlanTask = z.object({
  /** Stable while the recipe's method keeps its waits: `shop`, or `<recipe id>:<session index>`. */
  key: z.string(),
  kind: PlanTaskKind,
  minutesBefore: z.number().int(),
  /** The dish or component it makes; null for the shopping. */
  recipe: z.object({ id: Id, name: z.string(), isComponent: z.boolean() }).nullable(),
  /** The planned dishes a component goes into; empty for a planned dish itself and for the shopping. */
  forDishes: z.array(z.string()),
  /** Which session of the method it is, from 1, and how many the method has. */
  session: z.number().int(),
  sessionCount: z.number().int(),
  steps: z.array(z.string()),
  /** How long to leave it before the next session, or before it is used. */
  waitAfterMinutes: z.number().int(),
  isDone: z.boolean(),
});
export type PlanTask = z.infer<typeof PlanTask>;

/** A component of the plan's dishes that can be frozen, and whether the cook has it in the freezer already. */
export const FreezableComponent = z.object({ id: Id, name: z.string(), forDishes: z.array(z.string()), isFrozen: z.boolean() });
export type FreezableComponent = z.infer<typeof FreezableComponent>;

export const CookingPlanDetails = z.object({
  id: Id,
  name: z.string(),
  createdAt: IsoDateTime,
  isArchived: z.boolean(),
  chains: z.array(z.string()),
  dishes: z.array(PlannedDish),
  /** Components the cook may have premade and frozen; what a frozen one needs is in neither the items nor the timeline. */
  freezable: z.array(FreezableComponent),
  items: z.array(ShoppingListItem),
  /** What to do and when, earliest first. */
  timeline: z.array(PlanTask),
  choices: z.array(ChoiceMade),
  problems: z.array(ResolveProblem),
});
export type CookingPlanDetails = z.infer<typeof CookingPlanDetails>;
