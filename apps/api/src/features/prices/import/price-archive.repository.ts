import { desc, eq, sql } from 'drizzle-orm';
import { CHAINS } from '@mangia/contracts/chains';
import type { Db } from '../../../shared/db/db.module.js';
import { priceChainProducts, priceImports, priceProducts } from '../../../shared/db/schema.js';
import { FOLD_FROM, FOLD_TO } from '../../../shared/price-source/search-normalize.js';
import type { ChainProductRow } from '../domain/chain-aggregator.js';

export type LastImport = { archiveDate: string; archiveUpdated: string | null };
export type ImportRecord = LastImport & { chains: number; products: number };

const INSERT_BATCH = 1000;
const KEPT_IMPORTS = 30;

function* batches<T>(rows: Iterable<T>, size: number): Generator<T[]> {
  let batch: T[] = [];
  for (const row of rows) {
    batch.push(row);
    if (batch.length < size) continue;
    yield batch;
    batch = [];
  }
  if (batch.length > 0) yield batch;
}

export class PriceArchiveRepository {
  constructor(private readonly db: Db) {}

  async lastImport(): Promise<LastImport | null> {
    const [row] = await this.db
      .select({ archiveDate: priceImports.archiveDate, archiveUpdated: priceImports.archiveUpdated })
      .from(priceImports)
      .orderBy(desc(priceImports.id))
      .limit(1);
    return row ?? null;
  }

  async replaceChain(chain: string, rows: Iterable<ChainProductRow>): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(priceChainProducts).where(eq(priceChainProducts.chain, chain));
      for (const batch of batches(rows, INSERT_BATCH)) await tx.insert(priceChainProducts).values(batch).execute();
    });
  }

  async rebuildProducts(): Promise<number> {
    const chainOrder = `{${CHAINS.map((chain) => chain.code).join(',')}}`;
    return this.db.transaction(async (tx) => {
      await tx.delete(priceProducts);
      const result = await tx.execute(sql`
        insert into ${priceProducts} (ean, name, brand, search_text, chain_count)
        select ean,
               (array_agg(name order by array_position(${chainOrder}::text[], chain)))[1],
               mode() within group (order by brand),
               translate(lower(string_agg(distinct concat_ws(' ', brand, name), ' ')), ${FOLD_FROM}, ${FOLD_TO}),
               count(*)
        from ${priceChainProducts}
        group by ean`);
      return result.rowCount ?? 0;
    });
  }

  async recordImport(record: ImportRecord): Promise<void> {
    await this.db.insert(priceImports).values(record).execute();
    await this.db.execute(
      sql`delete from ${priceImports} where id not in (select id from ${priceImports} order by id desc limit ${KEPT_IMPORTS})`,
    );
  }
}
