import { z } from 'zod';
import { Id } from '../common/index.js';

export const DISH_KINDS = ['dish', 'component'] as const;
export const DishKind = z.enum(DISH_KINDS);
export type DishKind = z.infer<typeof DishKind>;

export const VERSION_STATUSES = ['experimental', 'active', 'retired'] as const;
export const VersionStatus = z.enum(VERSION_STATUSES);
export type VersionStatus = z.infer<typeof VersionStatus>;

export const TIERS = ['best', 'good', 'fallback', 'no'] as const;
export const Tier = z.enum(TIERS);
export type Tier = z.infer<typeof Tier>;

export const REF_TYPES = ['ingredient', 'component'] as const;
export const RefType = z.enum(REF_TYPES);
export type RefType = z.infer<typeof RefType>;

export const Ref = z.object({ type: RefType, id: Id });
export type Ref = z.infer<typeof Ref>;

export const NamedRef = Ref.extend({ name: z.string() });
export type NamedRef = z.infer<typeof NamedRef>;

export const DishName = z.object({ id: Id, name: z.string() });
export type DishName = z.infer<typeof DishName>;

/** Units a recipe line can measure in. A line without a unit is a plain count ("2 eggs"). */
export const RECIPE_UNITS = [
  'g',
  'kg',
  'ml',
  'dl',
  'l',
  'tsp',
  'tbsp',
  'cup',
  'pinch',
  'lb',
  'oz',
  'slice',
  'clove',
  'bunch',
  'can',
  'handful',
] as const;
export const RecipeUnit = z.enum(RECIPE_UNITS);
export type RecipeUnit = z.infer<typeof RecipeUnit>;

export const isRecipeUnit = (unit: string | null): unit is RecipeUnit => (RECIPE_UNITS as readonly (string | null)[]).includes(unit);

/** The kinds of meal a dish is, in the order a menu serves them. Menus and the cook page group dishes by these. */
export const COURSES = [
  'breakfast',
  'antipasto',
  'appetizer',
  'soup',
  'salad',
  'firstCourse',
  'main',
  'side',
  'dessert',
  'snack',
  'drink',
] as const;
export const Course = z.enum(COURSES);
export type Course = z.infer<typeof Course>;

/** Groups items by course in menu order; items without a course come last under `null`. Keeps each group's order. */
export function groupByCourse<T extends { course: Course | null }>(items: readonly T[]): { course: Course | null; items: T[] }[] {
  const order: (Course | null)[] = [...COURSES, null];
  return order
    .map((course) => ({ course, items: items.filter((item) => item.course === course) }))
    .filter((group) => group.items.length > 0);
}
