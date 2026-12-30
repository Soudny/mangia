import { z } from 'zod';
import { optionalText } from '../common/index.js';
import { Ref, Tier } from '../cookbook/index.js';
import { AheadMinutes } from './timing.js';

/** What a line or an option of a recipe being revised names: something the cook has, or (with no `ref`) a new ingredient. */
export const RevisionItem = z.object({
  ref: Ref.nullable(),
  name: z.string().trim().min(1).max(120),
  /** A new ingredient: whether it is a staple, always at home. */
  isStaple: z.boolean().default(false),
});
export type RevisionItem = z.infer<typeof RevisionItem>;

const lineExtras = { quantity: z.number().positive().max(1_000_000).nullable(), unit: optionalText(30), note: optionalText(200) };

export const RevisionLine = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('item'), item: RevisionItem, ...lineExtras }),
  z.object({
    kind: z.literal('slot'),
    slotName: z.string().trim().max(60),
    ...lineExtras,
    options: z.array(z.object({ item: RevisionItem, tier: Tier, note: optionalText(200) })).max(20),
  }),
]);
export type RevisionLine = z.infer<typeof RevisionLine>;

/** A version's recipe as the cook is editing it, saved or not: what a revision starts from and what it gives back. */
export const RevisionRecipe = z.object({
  servings: z.number().int().positive().max(1000).nullable(),
  makeAheadMinutes: AheadMinutes.nullable(),
  instructions: z.string().max(20_000),
  lines: z.array(RevisionLine).max(100),
});
export type RevisionRecipe = z.infer<typeof RevisionRecipe>;

/** Asks for a recipe to be changed the way the cook says, in their own words. Nothing is saved. */
export const ReviseVersionQuery = z.object({ request: z.string().trim().min(1).max(2000), recipe: RevisionRecipe });
export type ReviseVersionQuery = z.infer<typeof ReviseVersionQuery>;

/** The revised recipe for the cook to check and save; `reply` tells them what changed, or why nothing did. */
export const VersionRevision = z.object({ isChanged: z.boolean(), reply: z.string(), recipe: RevisionRecipe });
export type VersionRevision = z.infer<typeof VersionRevision>;
