import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

/** The app's languages, as the user's `lang` holds them. */
export const LANGS = ['hr', 'en'] as const;

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const user = pgTable(
  'user',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    /** The language the cook picked for the app ('hr' or 'en'), applied whenever they sign in; null until they pick. */
    lang: text('lang', { enum: LANGS }),
    ...timestamps,
  },
  (t) => [check('user_lang_ck', sql`${t.lang} is null or ${t.lang} in ('hr', 'en')`)],
);

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  ...timestamps,
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  ...timestamps,
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ...timestamps,
});

export const userPreferredChains = pgTable(
  'user_preferred_chains',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    chainCode: text('chain_code').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.chainCode] })],
);

export const DISH_KINDS = ['dish', 'component'] as const;
export const VERSION_STATUSES = ['experimental', 'active', 'retired'] as const;
export const LINE_KINDS = ['item', 'slot'] as const;
export const TIERS = ['best', 'good', 'fallback', 'no'] as const;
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
/** Where in the store an ingredient is found. */
export const INGREDIENT_CATEGORIES = [
  'produce',
  'bakery',
  'meat',
  'fish',
  'deli',
  'dairy',
  'grains',
  'baking',
  'canned',
  'sauces',
  'spices',
  'snacks',
  'drinks',
  'frozen',
  'other',
] as const;

const id = () => integer('id').primaryKey().generatedAlwaysAsIdentity();
const ownerId = () =>
  text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' });

export const ingredients = pgTable(
  'ingredients',
  {
    id: id(),
    userId: ownerId(),
    /**
     * Its name in Croatian and in English: shown in the cook's language, and used to match recipes and search stores
     * in either. The cook names it in one; the other is null until translated. Names are unique per cook in either
     * language, ignoring case, which the app checks (a translation may clash, and is kept anyway).
     */
    nameHr: text('name_hr'),
    nameEn: text('name_en'),
    isStaple: boolean('is_staple').notNull().default(false),
    /** Where in the store it is found: worked out with its missing name, null until then, and the cook can change it. */
    category: text('category', { enum: INGREDIENT_CATEGORIES }),
    ...timestamps,
  },
  (t) => [
    check('ingredients_named_ck', sql`${t.nameHr} is not null or ${t.nameEn} is not null`),
    index('ingredients_incomplete_idx')
      .on(t.id)
      .where(sql`${t.nameHr} is null or ${t.nameEn} is null or ${t.category} is null`),
  ],
);

/**
 * A photo the cook uploaded or a recipe page showed, kept in the image store under `images/<id>.webp`. Its id is
 * random, so it is served to anyone who has it (guests see dish photos on menus).
 */
export const images = pgTable(
  'images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: ownerId(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    byteSize: integer('byte_size').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('images_user_idx').on(t.userId)],
);

/**
 * The store products, by barcode, an ingredient can be bought as, in the cook's order: the first is the one they
 * prefer, the others are alternatives for a store that does not have it.
 */
export const ingredientProducts = pgTable(
  'ingredient_products',
  {
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'cascade' }),
    ean: text('ean').notNull(),
    label: text('label').notNull(),
    position: integer('position').notNull(),
  },
  (t) => [primaryKey({ columns: [t.ingredientId, t.ean] })],
);

export const dishes = pgTable(
  'dishes',
  {
    id: id(),
    userId: ownerId(),
    name: text('name').notNull(),
    description: text('description'),
    kind: text('kind', { enum: DISH_KINDS }).notNull().default('dish'),
    /** The kind of meal a dish is (main, dessert…); menus group by it. */
    course: text('course', { enum: COURSES }),
    championVariantId: integer('champion_variant_id').references((): AnyPgColumn => variants.id, {
      onDelete: 'set null',
    }),
    /** A component's store-bought stand-in: the ingredient you can buy instead of making it. */
    storeBoughtIngredientId: integer('store_bought_ingredient_id').references(() => ingredients.id, { onDelete: 'set null' }),
    /** A component that can be made in advance and frozen. */
    canFreeze: boolean('can_freeze').notNull().default(false),
    imageId: uuid('image_id').references(() => images.id, { onDelete: 'set null' }),
    /** The link the dish was read from: its starting point. */
    sourceUrl: text('source_url'),
    /** The random part of the dish's public link, made the first time it is shared and kept when it is unshared. */
    shareSlug: text('share_slug').unique(),
    /** Whether anyone with the link can read the recipe. */
    isPublic: boolean('is_public').notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index('dishes_image_idx').on(t.imageId),
    uniqueIndex('dishes_user_name_uq').on(t.userId, sql`lower(${t.name})`),
    uniqueIndex('dishes_store_bought_uq').on(t.storeBoughtIngredientId),
    check('dishes_kind_ck', sql`${t.kind} in ('dish', 'component')`),
    check(
      'dishes_course_ck',
      sql`${t.course} is null or ${t.course} in ('breakfast', 'antipasto', 'appetizer', 'soup', 'salad', 'firstCourse', 'main', 'side', 'dessert', 'snack', 'drink')`,
    ),
    check('dishes_store_bought_ck', sql`${t.storeBoughtIngredientId} is null or ${t.kind} = 'component'`),
  ],
);

/**
 * Dishes the cook deleted, and why, if they said. `sourceKey` is the link the dish was read from, in the form links
 * are compared in, so reading that link again reminds the cook they deleted what it gave.
 */
export const deletedDishes = pgTable(
  'deleted_dishes',
  {
    id: id(),
    userId: ownerId(),
    name: text('name').notNull(),
    kind: text('kind', { enum: DISH_KINDS }).notNull(),
    reason: text('reason'),
    sourceUrl: text('source_url'),
    sourceKey: text('source_key'),
    deletedAt: timestamp('deleted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('deleted_dishes_user_source_idx').on(t.userId, t.sourceKey)],
);

export const variants = pgTable(
  'variants',
  {
    id: id(),
    dishId: integer('dish_id')
      .notNull()
      .references(() => dishes.id, { onDelete: 'cascade' }),
    parentVariantId: integer('parent_variant_id').references((): AnyPgColumn => variants.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    instructions: text('instructions').notNull().default(''),
    status: text('status', { enum: VERSION_STATUSES }).notNull().default('experimental'),
    servings: integer('servings'),
    /** How long before it is eaten or used it has to be made (dough that rests overnight), or null. */
    makeAheadMinutes: integer('make_ahead_minutes'),
    ...timestamps,
  },
  (t) => [
    index('variants_dish_idx').on(t.dishId),
    check('variants_make_ahead_ck', sql`${t.makeAheadMinutes} is null or ${t.makeAheadMinutes} > 0`),
    check('variants_status_ck', sql`${t.status} in ('experimental', 'active', 'retired')`),
    check('variants_servings_ck', sql`${t.servings} is null or ${t.servings} > 0`),
  ],
);

export const variantLines = pgTable(
  'variant_lines',
  {
    id: id(),
    variantId: integer('variant_id')
      .notNull()
      .references(() => variants.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    kind: text('kind', { enum: LINE_KINDS }).notNull(),
    ingredientId: integer('ingredient_id').references(() => ingredients.id, { onDelete: 'restrict' }),
    componentDishId: integer('component_dish_id').references(() => dishes.id, { onDelete: 'restrict' }),
    slotName: text('slot_name'),
    quantity: numeric('quantity', { precision: 12, scale: 3, mode: 'number' }),
    unit: text('unit'),
    note: text('note'),
  },
  (t) => [
    index('variant_lines_variant_idx').on(t.variantId),
    index('variant_lines_ingredient_idx').on(t.ingredientId),
    index('variant_lines_component_idx').on(t.componentDishId),
    check(
      'variant_lines_shape_ck',
      sql`(${t.kind} = 'item' and num_nonnulls(${t.ingredientId}, ${t.componentDishId}) = 1)
        or (${t.kind} = 'slot' and ${t.slotName} is not null and num_nonnulls(${t.ingredientId}, ${t.componentDishId}) = 0)`,
    ),
  ],
);

export const slotOptions = pgTable(
  'slot_options',
  {
    id: id(),
    lineId: integer('line_id')
      .notNull()
      .references(() => variantLines.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    ingredientId: integer('ingredient_id').references(() => ingredients.id, { onDelete: 'restrict' }),
    componentDishId: integer('component_dish_id').references(() => dishes.id, { onDelete: 'restrict' }),
    tier: text('tier', { enum: TIERS }).notNull(),
    note: text('note'),
  },
  (t) => [
    index('slot_options_line_idx').on(t.lineId),
    index('slot_options_ingredient_idx').on(t.ingredientId),
    index('slot_options_component_idx').on(t.componentDishId),
    check('slot_options_ref_ck', sql`num_nonnulls(${t.ingredientId}, ${t.componentDishId}) = 1`),
    check('slot_options_tier_ck', sql`${t.tier} in ('best', 'good', 'fallback', 'no')`),
  ],
);

export const WINNERS = ['a', 'b', 'draw'] as const;

export type ChoiceSnapshotJson = { slotName: string; ref: { type: 'ingredient' | 'component'; id: number; name: string } }[];

export const cookLogs = pgTable(
  'cook_logs',
  {
    id: id(),
    userId: ownerId(),
    variantId: integer('variant_id')
      .notNull()
      .references(() => variants.id, { onDelete: 'cascade' }),
    cookedAt: date('cooked_at', { mode: 'string' }).notNull(),
    /** How happy the cook was with it, from 1 to 5 stars in quarters. */
    rating: real('rating'),
    notes: text('notes'),
    choices: jsonb('choices').$type<ChoiceSnapshotJson>().notNull().default([]),
    /** The cooking plan it was cooked in, when it is that plan's review of the dish. */
    planId: integer('plan_id').references((): AnyPgColumn => cookingPlans.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [
    index('cook_logs_user_idx').on(t.userId, t.cookedAt),
    index('cook_logs_variant_idx').on(t.variantId),
    uniqueIndex('cook_logs_plan_variant_uq').on(t.planId, t.variantId),
    check('cook_logs_rating_ck', sql`${t.rating} is null or (${t.rating} between 1 and 5 and ${t.rating} * 4 = floor(${t.rating} * 4))`),
  ],
);

export const PRODUCT_VERDICTS = ['good', 'okay', 'avoid'] as const;

/**
 * The store products a cook used for a dish's ingredients when they cooked it, and how each worked in that dish:
 * well, okay, or one to avoid in it.
 */
export const cookLogProducts = pgTable(
  'cook_log_products',
  {
    cookLogId: integer('cook_log_id')
      .notNull()
      .references(() => cookLogs.id, { onDelete: 'cascade' }),
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'cascade' }),
    ean: text('ean').notNull(),
    label: text('label').notNull(),
    verdict: text('verdict', { enum: PRODUCT_VERDICTS }),
  },
  (t) => [
    primaryKey({ columns: [t.cookLogId, t.ingredientId] }),
    index('cook_log_products_ingredient_idx').on(t.ingredientId),
    check('cook_log_products_verdict_ck', sql`${t.verdict} is null or ${t.verdict} in ('good', 'okay', 'avoid')`),
  ],
);

export const matchups = pgTable(
  'matchups',
  {
    id: id(),
    userId: ownerId(),
    dishId: integer('dish_id')
      .notNull()
      .references(() => dishes.id, { onDelete: 'cascade' }),
    cookLogAId: integer('cook_log_a_id')
      .notNull()
      .references(() => cookLogs.id, { onDelete: 'cascade' }),
    cookLogBId: integer('cook_log_b_id')
      .notNull()
      .references(() => cookLogs.id, { onDelete: 'cascade' }),
    winner: text('winner', { enum: WINNERS }).notNull(),
    criteria: text('criteria')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    notes: text('notes'),
    ...timestamps,
  },
  (t) => [
    index('matchups_dish_idx').on(t.dishId),
    check('matchups_winner_ck', sql`${t.winner} in ('a', 'b', 'draw')`),
    check('matchups_distinct_ck', sql`${t.cookLogAId} <> ${t.cookLogBId}`),
  ],
);

export const ORDER_STATUSES = ['new', 'seen', 'done'] as const;

export const menus = pgTable(
  'menus',
  {
    id: id(),
    userId: ownerId(),
    name: text('name').notNull(),
    description: text('description'),
    publicSlug: text('public_slug').notNull().unique(),
    isPublic: boolean('is_public').notNull().default(false),
    ...timestamps,
  },
  (t) => [index('menus_user_idx').on(t.userId)],
);

export const menuItems = pgTable(
  'menu_items',
  {
    menuId: integer('menu_id')
      .notNull()
      .references(() => menus.id, { onDelete: 'cascade' }),
    dishId: integer('dish_id')
      .notNull()
      .references(() => dishes.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
  },
  (t) => [primaryKey({ columns: [t.menuId, t.dishId] }), index('menu_items_dish_idx').on(t.dishId)],
);

export const guestOrders = pgTable(
  'guest_orders',
  {
    id: id(),
    menuId: integer('menu_id')
      .notNull()
      .references(() => menus.id, { onDelete: 'cascade' }),
    guestName: text('guest_name').notNull(),
    note: text('note'),
    status: text('status', { enum: ORDER_STATUSES }).notNull().default('new'),
    ...timestamps,
  },
  (t) => [
    index('guest_orders_menu_idx').on(t.menuId, t.status),
    check('guest_orders_status_ck', sql`${t.status} in ('new', 'seen', 'done')`),
  ],
);

export const guestOrderItems = pgTable(
  'guest_order_items',
  {
    id: id(),
    orderId: integer('order_id')
      .notNull()
      .references(() => guestOrders.id, { onDelete: 'cascade' }),
    dishId: integer('dish_id').references(() => dishes.id, { onDelete: 'set null' }),
    dishName: text('dish_name').notNull(),
  },
  (t) => [index('guest_order_items_order_idx').on(t.orderId)],
);

export const cookingPlans = pgTable(
  'cooking_plans',
  {
    id: id(),
    userId: ownerId(),
    name: text('name').notNull(),
    /** The chains to shop at, starting as the cook's preferred ones. */
    chains: text('chains').array().notNull(),
    /** When the cook put it away: it is kept, but no longer listed with the plans in use. */
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index('cooking_plans_user_idx').on(t.userId, t.createdAt)],
);

export const cookingPlanDishes = pgTable(
  'cooking_plan_dishes',
  {
    planId: integer('plan_id')
      .notNull()
      .references(() => cookingPlans.id, { onDelete: 'cascade' }),
    dishId: integer('dish_id')
      .notNull()
      .references(() => dishes.id, { onDelete: 'cascade' }),
    portions: integer('portions').notNull(),
    position: integer('position').notNull(),
    /** The version to cook; null for the dish's main one (also when the chosen one is deleted). */
    variantId: integer('variant_id').references(() => variants.id, { onDelete: 'set null' }),
  },
  (t) => [
    primaryKey({ columns: [t.planId, t.dishId] }),
    index('cooking_plan_dishes_dish_idx').on(t.dishId),
    check('cooking_plan_dishes_portions_ck', sql`${t.portions} > 0`),
  ],
);

/** Where the cook overrode the default: staples start at home, everything else to buy. */
export const cookingPlanAtHome = pgTable(
  'cooking_plan_at_home',
  {
    planId: integer('plan_id')
      .notNull()
      .references(() => cookingPlans.id, { onDelete: 'cascade' }),
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'cascade' }),
    hasAtHome: boolean('has_at_home').notNull(),
  },
  (t) => [primaryKey({ columns: [t.planId, t.ingredientId] }), index('cooking_plan_at_home_ingredient_idx').on(t.ingredientId)],
);

/** The components the cook has premade in the freezer: the plan skips making them and shopping for them. */
export const cookingPlanFrozen = pgTable(
  'cooking_plan_frozen',
  {
    planId: integer('plan_id')
      .notNull()
      .references(() => cookingPlans.id, { onDelete: 'cascade' }),
    componentId: integer('component_id')
      .notNull()
      .references(() => dishes.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.planId, t.componentId] }), index('cooking_plan_frozen_component_idx').on(t.componentId)],
);

/** The timeline tasks the cook ticked off, by task key (see `PlanTask.key`). */
export const cookingPlanTasksDone = pgTable(
  'cooking_plan_tasks_done',
  {
    planId: integer('plan_id')
      .notNull()
      .references(() => cookingPlans.id, { onDelete: 'cascade' }),
    taskKey: text('task_key').notNull(),
  },
  (t) => [primaryKey({ columns: [t.planId, t.taskKey] })],
);

export const priceChainProducts = pgTable(
  'price_chain_products',
  {
    chain: text('chain').notNull(),
    ean: text('ean').notNull(),
    name: text('name').notNull(),
    brand: text('brand'),
    category: text('category'),
    quantity: text('quantity'),
    unit: text('unit'),
    minCents: integer('min_cents').notNull(),
    maxCents: integer('max_cents').notNull(),
    avgCents: integer('avg_cents').notNull(),
    priceDate: date('price_date', { mode: 'string' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.chain, t.ean] }), index('price_chain_products_ean_idx').on(t.ean)],
);

export const priceProducts = pgTable(
  'price_products',
  {
    ean: text('ean').primaryKey(),
    name: text('name').notNull(),
    brand: text('brand'),
    searchText: text('search_text').notNull(),
    chainCount: integer('chain_count').notNull(),
  },
  (t) => [index('price_products_search_idx').using('gin', sql`${t.searchText} gin_trgm_ops`)],
);

export const priceImports = pgTable('price_imports', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  archiveDate: date('archive_date', { mode: 'string' }).notNull(),
  archiveUpdated: text('archive_updated'),
  chains: integer('chains').notNull(),
  products: integer('products').notNull(),
  finishedAt: timestamp('finished_at', { withTimezone: true }).notNull().defaultNow(),
});
