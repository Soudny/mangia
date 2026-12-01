import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { and, desc, inArray, sql } from 'drizzle-orm';
import type { ChainPrice, Product } from '../../../shared/prices.js';
import { DB, type Db } from '../../db/db.module.js';
import { priceChainProducts, priceImports, priceProducts } from '../../db/schema.js';
import { PriceLookupNotConfiguredError } from '../cijene.client.js';
import { PriceSource } from '../price-source.js';
import { searchNormalize } from './aggregate.js';

/** Prices from our copy of the latest Cijene daily archive (see ArchiveImporter). */
@Injectable()
export class ArchivePriceSource extends PriceSource implements OnApplicationBootstrap, OnApplicationShutdown {
  readonly kind = 'archive' as const;
  private archiveDate: string | null = null;
  private timer: NodeJS.Timeout | undefined;

  constructor(@Inject(DB) private readonly db: Db) {
    super();
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.refresh();
    // Notices imports run by another process (`npm run prices:import`).
    this.timer = setInterval(() => void this.refresh().catch(() => undefined), 5 * 60_000).unref();
  }

  onApplicationShutdown(): void {
    clearInterval(this.timer);
  }

  /** Re-reads which archive is imported; call after an import. */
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

  async searchProducts(params: { q: string; chains?: readonly string[]; limit?: number }): Promise<Product[]> {
    this.assertReady();
    const terms = searchNormalize(params.q).split(/\s+/).filter(Boolean).slice(0, 8);
    if (terms.length === 0) return [];
    const chains = params.chains?.length ? [...params.chains] : null;
    const termMatch = sql.join(
      terms.map((t) => sql`${priceProducts.searchText} like ${`%${escapeLike(t)}%`}`),
      sql` and `,
    );
    const inChains = chains
      ? sql`exists (select 1 from ${priceChainProducts} c where c.ean = ${priceProducts.ean} and c.chain in ${chains})`
      : sql`true`;
    const matches = await this.db
      .select({ ean: priceProducts.ean })
      .from(priceProducts)
      .where(and(termMatch, inChains))
      // Products sold by more chains first (a good stand-in for "common"), then shorter names.
      .orderBy(desc(priceProducts.chainCount), sql`length(${priceProducts.name})`, priceProducts.ean)
      .limit(params.limit ?? 20);
    const products = await this.load(
      matches.map((m) => m.ean),
      chains,
    );
    return matches.map((m) => products.get(m.ean)).filter((p): p is Product => Boolean(p));
  }

  async getProduct(ean: string, chains?: readonly string[]): Promise<Product | null> {
    this.assertReady();
    const products = await this.load([ean], chains?.length ? [...chains] : null);
    return products.get(ean) ?? null;
  }

  private assertReady(): void {
    if (!this.isConfigured) throw new PriceLookupNotConfiguredError();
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
    const byEan = new Map<string, ChainPrice[]>();
    for (const r of rows) {
      const list = byEan.get(r.ean) ?? [];
      list.push({
        chain: r.chain,
        name: r.name,
        brand: r.brand,
        category: r.category,
        quantity: r.quantity,
        unit: r.unit,
        minCents: r.minCents,
        maxCents: r.maxCents,
        avgCents: r.avgCents,
        priceDate: r.priceDate,
      });
      byEan.set(r.ean, list);
    }
    const out = new Map<string, Product>();
    for (const h of heads) {
      const chainPrices = byEan.get(h.ean) ?? [];
      // Sizes are written differently by every chain ("0.20 kg", "g (1kg)"), and names already
      // carry them, so the product itself has none.
      out.set(h.ean, { ean: h.ean, name: h.name, brand: h.brand, quantity: null, unit: null, chains: chainPrices });
    }
    return out;
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}
