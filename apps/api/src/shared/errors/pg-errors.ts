import type { StillUsedBy } from '@mangia/contracts/common';

export type PgErrorLike = {
  code: string;
  table?: string;
  constraint?: string;
  detail?: string;
};

const PG_ERROR_CODE = /^[0-9A-Z]{5}$/;
const MAX_CAUSE_DEPTH = 5;

const isPgError = (value: object): value is PgErrorLike =>
  'code' in value && typeof value.code === 'string' && PG_ERROR_CODE.test(value.code) && 'severity' in value;

export function findPgError(error: unknown): PgErrorLike | null {
  let current: unknown = error;
  for (let depth = 0; depth < MAX_CAUSE_DEPTH && current && typeof current === 'object'; depth++) {
    if (isPgError(current)) return current;
    current = 'cause' in current ? current.cause : undefined;
  }
  return null;
}

const REFERENCING_TABLES: Record<string, StillUsedBy> = {
  ingredients: 'ingredient',
  dishes: 'dish',
  variants: 'version',
  variant_lines: 'recipe',
  slot_options: 'choice',
  cook_logs: 'cook_log',
  matchups: 'matchup',
  menus: 'menu',
  menu_sections: 'menu',
  menu_items: 'menu',
  guest_order_items: 'order',
  guest_orders: 'order',
  pantry_items: 'pantry',
};

export function referencingThing(detail: string | undefined): StillUsedBy | null {
  const table = /referenced from table "([^"]+)"/.exec(detail ?? '')?.[1];
  return table ? (REFERENCING_TABLES[table] ?? null) : null;
}
