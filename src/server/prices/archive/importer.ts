import { desc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type pg from 'pg';
import { CHAINS } from '../../../shared/chains.js';
import * as schema from '../../db/schema.js';
import { priceChainProducts, priceImports, priceProducts } from '../../db/schema.js';
import { ChainAggregator, FOLD_FROM, FOLD_TO, type ChainProductRow } from './aggregate.js';
import { downloadToTemp, latestArchive, ZipReader, type ArchiveInfo } from './archive-file.js';
import { readCsv } from './csv.js';

type Db = NodePgDatabase<typeof schema>;

export interface ImportLogger {
  log(message: string): void;
  warn(message: string): void;
}

export type ImportResult =
  | { status: 'imported'; archiveDate: string; chains: number; products: number }
  | { status: 'upToDate'; archiveDate: string }
  | { status: 'busy' }
  | { status: 'noArchive' };

/** Arbitrary constant for pg_try_advisory_lock, so two imports never run at once. */
const LOCK_KEY = 72_610_401;
const INSERT_BATCH = 1000;

/**
 * Imports the newest Cijene daily archive: for every offered chain it keeps one row per barcode
 * (lowest, highest and average price across the chain's stores) and drops what was there before.
 * Chains missing from an archive keep their previous rows, so one failed scrape upstream doesn't
 * empty a chain.
 */
export class ArchiveImporter {
  constructor(
    private readonly pool: pg.Pool,
    private readonly db: Db,
    private readonly options: { listUrl: string; logger: ImportLogger; fetch?: typeof fetch },
  ) {}

  /** The last import, if any. */
  async lastImport(): Promise<{ archiveDate: string; archiveUpdated: string | null } | null> {
    const [row] = await this.db
      .select({ archiveDate: priceImports.archiveDate, archiveUpdated: priceImports.archiveUpdated })
      .from(priceImports)
      .orderBy(desc(priceImports.id))
      .limit(1);
    return row ?? null;
  }

  /** Imports the newest archive unless it is the one already imported (or `force`). */
  async importLatest(opts: { force?: boolean } = {}): Promise<ImportResult> {
    const archive = await latestArchive(this.options.listUrl, this.options.fetch);
    if (!archive) return { status: 'noArchive' };
    if (!opts.force) {
      const last = await this.lastImport();
      if (last && last.archiveDate === archive.date && last.archiveUpdated === archive.updated) {
        return { status: 'upToDate', archiveDate: archive.date };
      }
      if (last && last.archiveDate > archive.date) return { status: 'upToDate', archiveDate: last.archiveDate };
    }
    return this.withLock(async () => {
      this.options.logger.log(`Downloading price archive ${archive.date}`);
      const file = await downloadToTemp(archive.url);
      try {
        return await this.run(file.path, archive);
      } finally {
        await file.cleanup();
      }
    });
  }

  /** Imports an archive zip already on disk, dated `date` (YYYY-MM-DD). */
  importFile(path: string, date: string): Promise<ImportResult> {
    return this.withLock(() => this.run(path, { date, updated: null }));
  }

  private async run(path: string, archive: Pick<ArchiveInfo, 'date' | 'updated'>): Promise<ImportResult> {
    const zip = await ZipReader.open(path);
    try {
      let chains = 0;
      for (const { code } of CHAINS) {
        const productsCsv = `${code}/products.csv`;
        const pricesCsv = `${code}/prices.csv`;
        if (!zip.has(productsCsv) || !zip.has(pricesCsv)) {
          this.options.logger.warn(`Price archive ${archive.date} has no data for ${code}; keeping the previous prices`);
          continue;
        }
        const agg = new ChainAggregator(code, archive.date);
        for await (const row of readCsv(await zip.stream(productsCsv))) agg.addProduct(row);
        for await (const row of readCsv(await zip.stream(pricesCsv))) agg.addPrice(row);
        if (agg.size === 0) {
          this.options.logger.warn(`Price archive ${archive.date} has no usable prices for ${code}; keeping the previous prices`);
          continue;
        }
        await this.replaceChain(code, agg.rows());
        chains++;
        this.options.logger.log(`Imported ${agg.size} products for ${code}`);
      }
      const products = await this.rebuildProducts();
      await this.db.insert(priceImports).values({ archiveDate: archive.date, archiveUpdated: archive.updated, chains, products });
      // A short history is plenty; the prices themselves are only ever the latest.
      await this.db.execute(sql`delete from ${priceImports} where id not in (select id from ${priceImports} order by id desc limit 30)`);
      this.options.logger.log(`Price archive ${archive.date} imported: ${chains} chains, ${products} products`);
      return { status: 'imported', archiveDate: archive.date, chains, products };
    } finally {
      zip.close();
    }
  }

  private async replaceChain(chain: string, rows: Iterable<ChainProductRow>): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(priceChainProducts).where(eq(priceChainProducts.chain, chain));
      let batch: ChainProductRow[] = [];
      for (const row of rows) {
        batch.push(row);
        if (batch.length === INSERT_BATCH) {
          await tx.insert(priceChainProducts).values(batch);
          batch = [];
        }
      }
      if (batch.length) await tx.insert(priceChainProducts).values(batch);
    });
  }

  /** One row per barcode for name search: named after the first chain in our list that sells it, with the most common brand. */
  private async rebuildProducts(): Promise<number> {
    // A Postgres array literal: Drizzle would expand a JS array into a row. Chain codes need no quoting.
    const order = `{${CHAINS.map((c) => c.code).join(',')}}`;
    return this.db.transaction(async (tx) => {
      await tx.delete(priceProducts);
      const result = await tx.execute(sql`
        insert into ${priceProducts} (ean, name, brand, search_text, chain_count)
        select ean,
               (array_agg(name order by array_position(${order}::text[], chain)))[1],
               mode() within group (order by brand),
               translate(lower(string_agg(distinct concat_ws(' ', brand, name), ' ')), ${FOLD_FROM}, ${FOLD_TO}),
               count(*)
        from ${priceChainProducts}
        group by ean`);
      return result.rowCount ?? 0;
    });
  }

  private async withLock(run: () => Promise<ImportResult>): Promise<ImportResult> {
    const client = await this.pool.connect();
    try {
      const { rows } = await client.query<{ locked: boolean }>('select pg_try_advisory_lock($1) as locked', [LOCK_KEY]);
      if (!rows[0]?.locked) return { status: 'busy' };
      try {
        return await run();
      } finally {
        await client.query('select pg_advisory_unlock($1)', [LOCK_KEY]);
      }
    } finally {
      client.release();
    }
  }
}
