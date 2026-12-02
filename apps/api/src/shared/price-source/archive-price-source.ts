import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { and, desc, inArray, sql } from 'drizzle-orm';
import type { ChainPrice, Product } from '@mangia/contracts/prices';
import { DB, type Db } from '../db/db.module.js';
import { priceChainProducts, priceImports, priceProducts } from '../db/schema.js';
import { PricesNotSetUpError } from '../errors/app-error.js';
import { PriceSource, type ProductSearch } from './price-source.js';
import { searchNormalize } from './search-normalize.js';

type ChainProductRow = typeof priceChainProducts.$inferSelect;

const REFRESH_INTERVAL_MS = 5 * 60_000;
const MAX_SEARCH_TERMS = 8;
const DEFAULT_SEARCH_LIMIT = 20;

const escapeLike = (value: string): string => value.replaceAll(/[\\%_]/g, (char) => `\\${char}`);

const searchTerms = (q: string): string[] => searchNormalize(q).split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_TERMS);

const chainFilter = (chains: readonly string[] | undefined): string[] | null => (chains?.length ? [...chains] : null);

const toChainPrice = (row: ChainProductRow): ChainPrice => ({
  chain: row.chain,
  name: row.name,
  brand: row.brand,
  category: row.category,
  quantity: row.quantity,
  unit: row.unit,
  minCents: row.minCents,
  maxCents: row.maxCents,
  avgCents: row.avgCents,
  priceDate: row.priceDate,
});

function groupByEan(rows: ChainProductRow[]): Map<string, ChainPrice[]> {
  const byEan = new Map<string, ChainPrice[]>();
  for (const row of rows) {
    const prices = byEan.get(row.ean);
    if (prices) prices.push(toChainPrice(row));
    else byEan.set(row.ean, [toChainPrice(row)]);
  }
  return byEan;
}

@Injectable()
export class ArchivePriceSource extends PriceSource implements OnApplicationBootstrap, OnApplicationShutdown {
  readonly kind = 'archive' as const;
  private readonly logger = new Logger('Prices');
  private archiveDate: string | null = null;
  private timer: NodeJS.Timeout | undefined;

  constructor(@Inject(DB) private readonly db: Db) {
    super();
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.refresh();
    this.timer = setInterval(() => void this.refreshQuietly(), REFRESH_INTERVAL_MS).unref();
  }

  onApplicationShutdown(): void {
    clearInterval(this.timer);
  }

  async refresh(): Promise<void> {
    const [row] = await this.db
      .select({ archiveDate: priceImports.archiveDate })
      .from(priceImports)
      .orderBy(desc(priceImports.id))
      .limit(1);
    this.archiveDate = row?.archiveDate ?? null;
  }

  get isConfigured(): boolean {
    return this.archiveDate !== null;
  }

  override asOf(): string | null {
    return this.archiveDate;
  }

  async searchProducts({ q, chains, limit }: ProductSearch): Promise<Product[]> {
    this.assertReady();
    const terms = searchTerms(q);
    if (terms.length === 0) return [];
    const allowed = chainFilter(chains);
    const eans = await this.matchingEans(terms, allowed, limit ?? DEFAULT_SEARCH_LIMIT);
    const products = await this.load(eans, allowed);
    return eans.map((ean) => products.get(ean)).filter((product) => product !== undefined);
  }

  async getProduct(ean: string, chains?: readonly string[]): Promise<Product | null> {
    this.assertReady();
    const products = await this.load([ean], chainFilter(chains));
    return products.get(ean) ?? null;
  }

  private async refreshQuietly(): Promise<void> {
    await this.refresh().catch((error: unknown) => {
      this.logger.warn(`Could not re-read the imported price archive: ${error instanceof Error ? error.message : String(error)}`);
    });
  }

  private assertReady(): void {
    if (!this.isConfigured) throw new PricesNotSetUpError();
  }

  private async matchingEans(terms: string[], chains: string[] | null, limit: number): Promise<string[]> {
    const termMatch = sql.join(
      terms.map((term) => sql`${priceProducts.searchText} like ${`%${escapeLike(term)}%`}`),
      sql` and `,
    );
    const inChains = chains
      ? sql`exists (select 1 from ${priceChainProducts} c where c.ean = ${priceProducts.ean} and c.chain in ${chains})`
      : sql`true`;
    const rows = await this.db
      .select({ ean: priceProducts.ean })
      .from(priceProducts)
      .where(and(termMatch, inChains))
      .orderBy(desc(priceProducts.chainCount), sql`length(${priceProducts.name})`, priceProducts.ean)
      .limit(limit);
    return rows.map((row) => row.ean);
  }

  private async load(eans: string[], chains: string[] | null): Promise<Map<string, Product>> {
    if (eans.length === 0) return new Map();
    const [heads, rows] = await Promise.all([
      this.db.select().from(priceProducts).where(inArray(priceProducts.ean, eans)),
      this.db
        .select()
        .from(priceChainProducts)
        .where(and(inArray(priceChainProducts.ean, eans), chains ? inArray(priceChainProducts.chain, chains) : undefined)),
    ]);
    const byEan = groupByEan(rows);
    return new Map(
      heads.map((head) => [
        head.ean,
        { ean: head.ean, name: head.name, brand: head.brand, quantity: null, unit: null, chains: byEan.get(head.ean) ?? [] },
      ]),
    );
  }
}
