import { z } from 'zod';
import { COURSES } from '@mangia/contracts/cookbook';
import { IMPORT_UNITS } from '../domain/metric.js';

const Ingredient = z.object({
  name: z.string().describe('What you would buy or make, without amount or preparation, e.g. "garlic", "chicken thighs".'),
  quantity: z.number().nullable().describe('The amount as a number (½ is 0.5), or null when there is none.'),
  unit: z.enum(IMPORT_UNITS).nullable().describe('The metric unit from the list, or null for a plain count ("2 eggs").'),
  note: z.string().nullable().describe('Preparation or purpose, e.g. "finely chopped", "for the gravy", or null.'),
  isEstimate: z.boolean().describe('True when the amount is your estimate rather than stated.'),
  isComponent: z.boolean().describe('True for a prepared item that is a recipe of its own (stock, pesto, dough, curry paste).'),
  isEitherWay: z
    .boolean()
    .describe('True when home cooks commonly both buy it ready-made and make it themselves (bread, stock, pesto, tortillas).'),
  isStaple: z.boolean().describe('True for a pantry staple most cooks always have at home (salt, pepper, oil, sugar, flour).'),
});

const Steps = z.array(
  z.object({
    text: z.string().describe('One step of the method, without numbering.'),
    imageUrl: z.string().nullable().describe('Web address of the photo the source shows for this step, or null.'),
    waitMinutes: z
      .number()
      .int()
      .nullable()
      .describe('Minutes to wait after this step before the next one can start (rising, resting, marinating, chilling), or null.'),
  }),
);

const MakeAhead = z
  .number()
  .int()
  .nullable()
  .describe('Minutes before it is eaten or used that it has to be ready by, beyond the waits in its steps, or null.');

/** The structured recipe the reader is asked for. */
export const Extraction = z.object({
  isRecipe: z.boolean().describe('False when the source holds no recipe you can cook from.'),
  problem: z.string().nullable().describe('When isRecipe is false: one short sentence for the cook saying what was missing.'),
  name: z.string().describe('The dish name, short, without words like "best" or "easy".'),
  description: z.string().nullable().describe('One appetising sentence a guest could read on a menu, or null.'),
  servings: z.number().int().nullable().describe('How many people it serves, or null when the source does not say.'),
  course: z
    .enum(COURSES)
    .nullable()
    .describe('The kind of meal it is on a menu (firstCourse is pasta, risotto and the like), or null for a component or when unclear.'),
  ingredients: z
    .array(Ingredient)
    .describe('Every ingredient of the dish itself, in the order used; a component it makes is one ingredient here, not its parts.'),
  imageUrl: z.string().nullable().describe('Web address of the photo of the finished dish the source shows, or null.'),
  steps: Steps.describe('The method of the dish itself, one step per item, starting once its components are ready.'),
  makeAheadMinutes: MakeAhead,
  components: z
    .array(
      z.object({
        name: z.string().describe('Its name, exactly as the ingredient that stands for it in the dish is named, e.g. "pizza dough".'),
        servings: z.number().int().nullable().describe('How many servings of the dish it makes, or null when the source does not say.'),
        makeAheadMinutes: MakeAhead,
        ingredients: z.array(Ingredient).describe('Its ingredients, in the order used.'),
        steps: Steps.describe('Its method, one step per item.'),
      }),
    )
    .describe('The parts the recipe makes separately, each a recipe of its own; empty when there are none.'),
});
