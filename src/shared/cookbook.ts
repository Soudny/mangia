import { z } from 'zod';

export const DISH_KINDS = ['dish', 'component'] as const;
export type DishKind = (typeof DISH_KINDS)[number];

export const VERSION_STATUSES = ['experimental', 'active', 'retired'] as const;
export type VersionStatus = (typeof VERSION_STATUSES)[number];

/** How well an option works in a choice, best first. `no` means it doesn't work. */
export const TIERS = ['best', 'good', 'fallback', 'no'] as const;
export type Tier = (typeof TIERS)[number];

export const REF_TYPES = ['ingredient', 'component'] as const;
export type RefType = (typeof REF_TYPES)[number];

export const idSchema = z.coerce.number().int().positive().max(2_147_483_647);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

// ---------------------------------------------------------------------------
// Ingredients
// ---------------------------------------------------------------------------

export const ingredientInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: optionalText(60),
  isStaple: z.boolean().default(false),
});
export type IngredientInput = z.infer<typeof ingredientInputSchema>;

export const ingredientPatchSchema = ingredientInputSchema.partial();
export type IngredientPatch = z.infer<typeof ingredientPatchSchema>;

export const linkProductSchema = z.object({
  ean: z.string().trim().regex(/^\d{4,14}$/),
  label: z.string().trim().min(1).max(200),
});
export type LinkProductInput = z.infer<typeof linkProductSchema>;

export interface Ingredient {
  id: number;
  name: string;
  category: string | null;
  isStaple: boolean;
  productEan: string | null;
  productLabel: string | null;
  /** Number of recipe lines and choice options using it. */
  usageCount: number;
}

// ---------------------------------------------------------------------------
// Dishes and components
// ---------------------------------------------------------------------------

export const dishInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: optionalText(1000),
  kind: z.enum(DISH_KINDS).default('dish'),
  /** Name of the first version. */
  versionName: z.string().trim().min(1).max(120).default('Original'),
});
export type DishInput = z.infer<typeof dishInputSchema>;

export const dishPatchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: optionalText(1000).optional(),
});
export type DishPatch = z.infer<typeof dishPatchSchema>;

export const dishListQuerySchema = z.object({ kind: z.enum(DISH_KINDS).optional() });

export interface DishSummary {
  id: number;
  name: string;
  description: string | null;
  kind: DishKind;
  mainVersionId: number | null;
  mainVersionName: string | null;
  versionCount: number;
}

export interface VersionSummary {
  id: number;
  name: string;
  status: VersionStatus;
  servings: number | null;
  parentVersionId: number | null;
  isMain: boolean;
  createdAt: string;
}

export interface DishDetail extends DishSummary {
  versions: VersionSummary[];
  /** Recipes (by dish) that use this component. */
  usedBy: { id: number; name: string }[];
}

// ---------------------------------------------------------------------------
// Versions and lines
// ---------------------------------------------------------------------------

export const refSchema = z.object({ type: z.enum(REF_TYPES), id: idSchema });
export type Ref = z.infer<typeof refSchema>;

const quantitySchema = z.coerce.number().positive().max(1_000_000).nullish().transform((v) => v ?? null);

export const itemLineSchema = z.object({
  kind: z.literal('item'),
  ref: refSchema,
  quantity: quantitySchema,
  unit: optionalText(30),
  note: optionalText(200),
});

export const slotOptionSchema = z.object({
  ref: refSchema,
  tier: z.enum(TIERS),
  note: optionalText(200),
});

export const slotLineSchema = z.object({
  kind: z.literal('slot'),
  slotName: z.string().trim().min(1).max(60),
  quantity: quantitySchema,
  unit: optionalText(30),
  note: optionalText(200),
  options: z.array(slotOptionSchema).min(1).max(20),
});

export const lineInputSchema = z.discriminatedUnion('kind', [itemLineSchema, slotLineSchema]);
export type LineInput = z.infer<typeof lineInputSchema>;

export const saveLinesSchema = z.object({
  lines: z
    .array(lineInputSchema)
    .max(100)
    .superRefine((lines, ctx) => {
      const names = new Set<string>();
      lines.forEach((line, i) => {
        if (line.kind !== 'slot') return;
        const key = line.slotName.toLowerCase();
        if (names.has(key)) ctx.addIssue({ code: 'custom', path: [i, 'slotName'], message: 'Choice names must be unique' });
        names.add(key);
        const refs = new Set<string>();
        line.options.forEach((o, j) => {
          const k = `${o.ref.type}:${o.ref.id}`;
          if (refs.has(k)) ctx.addIssue({ code: 'custom', path: [i, 'options', j], message: 'Duplicate option' });
          refs.add(k);
        });
      });
    }),
});
export type SaveLinesInput = z.infer<typeof saveLinesSchema>;

export const versionPatchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  instructions: z.string().max(20_000).optional(),
  servings: z.coerce.number().int().positive().max(1000).nullable().optional(),
  status: z.enum(VERSION_STATUSES).optional(),
});
export type VersionPatch = z.infer<typeof versionPatchSchema>;

export const variationInputSchema = z.object({ name: z.string().trim().min(1).max(120).optional() });

/** A reference with its display name, as returned by the API. */
export interface NamedRef extends Ref {
  name: string;
}

export type LineView =
  | { kind: 'item'; ref: NamedRef; quantity: number | null; unit: string | null; note: string | null }
  | {
      kind: 'slot';
      slotName: string;
      quantity: number | null;
      unit: string | null;
      note: string | null;
      options: { ref: NamedRef; tier: Tier; note: string | null }[];
    };

export interface VersionDetail extends VersionSummary {
  dishId: number;
  dishName: string;
  dishKind: DishKind;
  instructions: string;
  parentVersionName: string | null;
  lines: LineView[];
}
