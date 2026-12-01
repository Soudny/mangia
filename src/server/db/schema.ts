// Drizzle schema. Keep this file free of relative imports so drizzle-kit can load it on its own.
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
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ---------------------------------------------------------------------------
// Better Auth tables (property names are what Better Auth expects)
// ---------------------------------------------------------------------------

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  ...timestamps,
});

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

// ---------------------------------------------------------------------------
// Stores
// ---------------------------------------------------------------------------

/** Chains a user shops at. No rows means "all known chains". */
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

// ---------------------------------------------------------------------------
// Cookbook
// ---------------------------------------------------------------------------

export const DISH_KINDS = ['dish', 'component'] as const;
export const VERSION_STATUSES = ['experimental', 'active', 'retired'] as const;
export const LINE_KINDS = ['item', 'slot'] as const;
export const TIERS = ['best', 'good', 'fallback', 'no'] as const;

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
    name: text('name').notNull(),
    category: text('category'),
    isStaple: boolean('is_staple').notNull().default(false),
    /** The only price-related data we store: which store product this ingredient is. */
    productEan: text('product_ean'),
    productLabel: text('product_label'),
    ...timestamps,
  },
  (t) => [uniqueIndex('ingredients_user_name_uq').on(t.userId, sql`lower(${t.name})`)],
);

export const dishes = pgTable(
  'dishes',
  {
    id: id(),
    userId: ownerId(),
    name: text('name').notNull(),
    description: text('description'),
    kind: text('kind', { enum: DISH_KINDS }).notNull().default('dish'),
    championVariantId: integer('champion_variant_id').references((): AnyPgColumn => variants.id, {
      onDelete: 'set null',
    }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('dishes_user_name_uq').on(t.userId, sql`lower(${t.name})`),
    check('dishes_kind_ck', sql`${t.kind} in ('dish', 'component')`),
  ],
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
    ...timestamps,
  },
  (t) => [
    index('variants_dish_idx').on(t.dishId),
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

// ---------------------------------------------------------------------------
// Lab
// ---------------------------------------------------------------------------

export const WINNERS = ['a', 'b', 'draw'] as const;

/** Snapshot of the option used per choice: survives later recipe edits. */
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
    rating: integer('rating'),
    notes: text('notes'),
    choices: jsonb('choices').$type<ChoiceSnapshotJson>().notNull().default([]),
    ...timestamps,
  },
  (t) => [
    index('cook_logs_user_idx').on(t.userId, t.cookedAt),
    index('cook_logs_variant_idx').on(t.variantId),
    check('cook_logs_rating_ck', sql`${t.rating} is null or ${t.rating} between 1 and 5`),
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
    criteria: text('criteria').array().notNull().default(sql`'{}'::text[]`),
    notes: text('notes'),
    ...timestamps,
  },
  (t) => [
    index('matchups_dish_idx').on(t.dishId),
    check('matchups_winner_ck', sql`${t.winner} in ('a', 'b', 'draw')`),
    check('matchups_distinct_ck', sql`${t.cookLogAId} <> ${t.cookLogBId}`),
  ],
);

// ---------------------------------------------------------------------------
// Menus and guest orders
// ---------------------------------------------------------------------------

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

export const menuSections = pgTable(
  'menu_sections',
  {
    id: id(),
    menuId: integer('menu_id')
      .notNull()
      .references(() => menus.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    position: integer('position').notNull(),
  },
  (t) => [index('menu_sections_menu_idx').on(t.menuId)],
);

export const menuItems = pgTable(
  'menu_items',
  {
    menuId: integer('menu_id')
      .notNull()
      .references(() => menus.id, { onDelete: 'cascade' }),
    sectionId: integer('section_id').references(() => menuSections.id, { onDelete: 'set null' }),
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
    /** Snapshot: the order still reads right after the dish is renamed or deleted. */
    dishName: text('dish_name').notNull(),
  },
  (t) => [index('guest_order_items_order_idx').on(t.orderId)],
);

// ---------------------------------------------------------------------------
// What's at home
// ---------------------------------------------------------------------------

export const PANTRY_ITEM_TYPES = ['ingredient', 'component'] as const;

/** A set of ingredient and component ids; no quantities. Replaced as a whole when saved. */
export const pantryItems = pgTable(
  'pantry_items',
  {
    userId: ownerId(),
    itemType: text('item_type', { enum: PANTRY_ITEM_TYPES }).notNull(),
    itemId: integer('item_id').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.itemType, t.itemId] }),
    check('pantry_items_type_ck', sql`${t.itemType} in ('ingredient', 'component')`),
  ],
);

// ---------------------------------------------------------------------------
// Store prices imported from the Cijene daily archives (only the latest)
// ---------------------------------------------------------------------------

/** One chain's latest price summary for one product (EAN), across all of its stores. */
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
    /** Archive date (YYYY-MM-DD) these prices come from. */
    priceDate: date('price_date', { mode: 'string' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.chain, t.ean] }), index('price_chain_products_ean_idx').on(t.ean)],
);

/** One row per EAN, rebuilt from price_chain_products after each import; used for name search. */
export const priceProducts = pgTable(
  'price_products',
  {
    ean: text('ean').primaryKey(),
    name: text('name').notNull(),
    brand: text('brand'),
    /** Lowercased names and brands from every chain, without diacritics. */
    searchText: text('search_text').notNull(),
    chainCount: integer('chain_count').notNull(),
  },
  (t) => [index('price_products_search_idx').using('gin', sql`${t.searchText} gin_trgm_ops`)],
);

/** Archives that were imported. The newest row is what the price tables hold. */
export const priceImports = pgTable('price_imports', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  archiveDate: date('archive_date', { mode: 'string' }).notNull(),
  /** The archive's "updated" stamp from the list, so a re-published archive is imported again. */
  archiveUpdated: text('archive_updated'),
  chains: integer('chains').notNull(),
  products: integer('products').notNull(),
  finishedAt: timestamp('finished_at', { withTimezone: true }).notNull().defaultNow(),
});
