import { parseArgs } from 'node:util';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from '../../../shared/db/schema.js';
import { ArchiveImporter, type ImportLogger, type ImportResult } from './archive-importer.js';

const DEFAULT_LIST_URL = 'https://api.cijene.dev/v0/list';
const ARCHIVE_DATE = /^\d{4}-\d{2}-\d{2}$/;
const POOL_SIZE = 2;

const logger: ImportLogger = {
  log: (message) => {
    console.log(message);
  },
  warn: (message) => {
    console.warn(message);
  },
};

type Options = { isForced: boolean; file: string | undefined; date: string | undefined };

function readOptions(): Options {
  const { values } = parseArgs({ options: { force: { type: 'boolean' }, file: { type: 'string' }, date: { type: 'string' } } });
  return { isForced: values.force ?? false, file: values.file, date: values.date };
}

function runImport(importer: ArchiveImporter, options: Options): Promise<ImportResult> | null {
  if (!options.file) return importer.importLatest({ isForced: options.isForced });
  if (!options.date || !ARCHIVE_DATE.test(options.date)) return null;
  return importer.importFile(options.file, options.date);
}

function exitCode(result: ImportResult): number {
  if (result.status === 'upToDate') console.log(`Already up to date (archive ${result.archiveDate})`);
  if (result.status === 'noArchive') console.warn('The archive list is empty');
  if (result.status !== 'busy') return 0;
  console.error('Another price import is running');
  return 1;
}

async function main(): Promise<number> {
  const options = readOptions();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set');
    return 1;
  }
  const listUrlFromEnv = process.env.PRICE_ARCHIVE_LIST_URL;
  const listUrl = listUrlFromEnv === undefined || listUrlFromEnv === '' ? DEFAULT_LIST_URL : listUrlFromEnv;
  const pool = new pg.Pool({ connectionString: databaseUrl, max: POOL_SIZE });
  try {
    const running = runImport(new ArchiveImporter(pool, drizzle(pool, { schema }), { listUrl, logger }), options);
    if (!running) {
      console.error('--file needs --date YYYY-MM-DD');
      return 1;
    }
    return exitCode(await running);
  } finally {
    await pool.end();
  }
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
