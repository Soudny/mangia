import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

/** ./drizzle at the repository root (this file runs from dist/server/db). */
const migrationsFolder = fileURLToPath(new URL('../../../drizzle', import.meta.url));

/** Applies pending migrations from ./drizzle. Already-applied ones are skipped. */
export async function runMigrations(databaseUrl: string): Promise<void> {
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 1 });
  try {
    await migrate(drizzle(pool), { migrationsFolder });
  } finally {
    await pool.end();
  }
}
