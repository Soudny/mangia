import { z } from 'zod';
import { optionalText } from '../common/index.js';
import { NamedRef, Ref, RefType, Tier } from '../cookbook/index.js';
import { AheadMinutes } from './timing.js';

const Quantity = z.coerce
  .number()
  .positive()
  .max(1_000_000)
  .nullish()
  .transform((value) => value ?? null);

const lineExtras = {
  quantity: Quantity,
  unit: optionalText(30),
  note: optionalText(200),
};

const ExistingTarget = z.object({ kind: z.literal('existing'), ref: Ref });

const NewTarget = z.object({
  kind: z.literal('new'),
  type: RefType,
  name: z.string().trim().min(1).max(100),
  /** A new ingredient: whether it is a staple, always at home. */
  isStaple: z.boolean().default(false),
  /** A new component: whether it can be bought too, which adds a store-bought ingredient of the same name. */
  canBuyToo: z.boolean().default(false),
});

/** A line of a new component's own recipe: like a dish's line, without a recipe of its own. */
export const RecipeLine = z.object({ target: z.discriminatedUnion('kind', [ExistingTarget, NewTarget]), ...lineExtras });
export type RecipeLine = z.infer<typeof RecipeLine>;

/** The recipe of a component created with a dish (the dough of a pizza): its method, servings and lines. */
export const ComponentRecipe = z.object({
  instructions: z.string().max(20_000).default(''),
  servings: z.coerce.number().int().positive().max(1000).nullish(),
  makeAheadMinutes: AheadMinutes.nullish().transform((minutes) => minutes ?? null),
  lines: z.array(RecipeLine).max(100).default([]),
});
export type ComponentRecipe = z.infer<typeof ComponentRecipe>;

/**
 * A line of a dish being created: it points at something the cook has, or names one to create with the dish. A new
 * component can come with its own recipe, which it gets when it is created.
 */
export const DishLineTarget = z.discriminatedUnion('kind', [ExistingTarget, NewTarget.extend({ recipe: ComponentRecipe.optional() })]);
export type DishLineTarget = z.infer<typeof DishLineTarget>;

export const NewDishLine = z.object({ target: DishLineTarget, ...lineExtras });
export type NewDishLine = z.infer<typeof NewDishLine>;

export const SlotName = z.string().trim().min(1).max(60);

export const ItemLineInput = z.object({ kind: z.literal('item'), ref: Ref, ...lineExtras });
export type ItemLineInput = z.infer<typeof ItemLineInput>;

export const SlotOptionInput = z.object({ ref: Ref, tier: Tier, note: optionalText(200) });
export type SlotOptionInput = z.infer<typeof SlotOptionInput>;

export const SlotLineInput = z.object({
  kind: z.literal('slot'),
  slotName: SlotName,
  ...lineExtras,
  options: z.array(SlotOptionInput).min(1).max(20),
});
export type SlotLineInput = z.infer<typeof SlotLineInput>;

export const LineInput = z.discriminatedUnion('kind', [ItemLineInput, SlotLineInput]);
export type LineInput = z.infer<typeof LineInput>;

const lineViewExtras = { quantity: z.number().nullable(), unit: z.string().nullable(), note: z.string().nullable() };

export const SlotOptionView = z.object({ ref: NamedRef, tier: Tier, note: z.string().nullable() });
export type SlotOptionView = z.infer<typeof SlotOptionView>;

export const LineView = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('item'), ref: NamedRef, ...lineViewExtras }),
  z.object({ kind: z.literal('slot'), slotName: z.string(), ...lineViewExtras, options: z.array(SlotOptionView) }),
]);
export type LineView = z.infer<typeof LineView>;
