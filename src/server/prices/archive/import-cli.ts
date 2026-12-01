/**
 * Imports the newest Cijene daily archive once, then exits. For cron jobs or a first import:
 *
 *   npm run prices:import                         # newest archive, if not imported yet
 *   npm run prices:import -- --force              # newest archive, even if already imported
 *   npm run prices:import -- --file a.zip --date 2026-11-30   # a zip already on disk
 *
 * Exit code 0 when imported or already up to date, 1 on failure.
 */
import { parseArgs } from 'node:util';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from '../../db/schema.js';
import { ArchiveImporter, type ImportResult } from './importer.js';

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: { force: { type: 'boolean' }, file: { type: 'string' }, date: { type: 'string' } },
  });
  // Only the database and the list URL matter here, so the full app config isn't required.
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set');
    return 1;
  }
  const listUrl = process.env.PRICE_ARCHIVE_LIST_URL || 'https://api.cijene.dev/v0/list';
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 2 });
  const logger = { log: (m: string) => console.log(m), warn: (m: string) => console.warn(m) };
  try {
    const importer = new ArchiveImporter(pool, drizzle(pool, { schema }), { listUrl, logger });
    let result: ImportResult;
    if (values.file) {
      if (!values.date || !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
        console.error('--file needs --date YYYY-MM-DD');
        return 1;
      }
      result = await importer.importFile(values.file, values.date);
    } else {
      result = await importer.importLatest({ force: values.force });
    }
    if (result.status === 'upToDate') console.log(`Already up to date (archive ${result.archiveDate})`);
    if (result.status === 'noArchive') console.warn('The archive list is empty');
    if (result.status === 'busy') {
      console.error('Another price import is running');
      return 1;
    }
    return 0;
  } finally {
    await pool.end();
  }
}

main().then(
  (code) => process.exit(code),
  (err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
