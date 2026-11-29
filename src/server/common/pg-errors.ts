/** Postgres error fields we care about (node-postgres DatabaseError). */
export interface PgErrorLike {
  code: string;
  table?: string;
  constraint?: string;
  detail?: string;
}

/** Finds a Postgres error on the error itself or its cause chain (Drizzle wraps driver errors). */
export function findPgError(err: unknown): PgErrorLike | null {
  let current: unknown = err;
  for (let depth = 0; depth < 5 && current && typeof current === 'object'; depth++) {
    const candidate = current as { code?: unknown; cause?: unknown; severity?: unknown };
    if (typeof candidate.code === 'string' && /^[0-9A-Z]{5}$/.test(candidate.code) && 'severity' in candidate) {
      return candidate as unknown as PgErrorLike;
    }
    current = candidate.cause;
  }
  return null;
}

const FRIENDLY_TABLES: Record<string, string> = {
  ingredients: 'an ingredient',
  dishes: 'a dish',
  variants: 'a recipe version',
  variant_lines: 'a recipe',
  slot_options: 'a recipe choice',
  cook_logs: 'a cook log',
  matchups: 'a matchup',
  menus: 'a menu',
  menu_sections: 'a menu section',
  menu_items: 'a menu',
  guest_order_items: 'an order',
  guest_orders: 'an order',
  pantry_items: 'the pantry',
};

/** Turns "Key (id)=(5) is still referenced from table "variant_lines"." into a readable phrase. */
export function describeReferencingTable(detail: string | undefined): string | null {
  const match = detail?.match(/referenced from table "([^"]+)"/);
  if (!match?.[1]) return null;
  return FRIENDLY_TABLES[match[1]] ?? match[1].replace(/_/g, ' ');
}
