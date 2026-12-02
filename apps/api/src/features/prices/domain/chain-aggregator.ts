import { isGtin } from './is-gtin.js';
import { cleanText, shelfPriceCents, type PriceRow } from './shelf-price.js';

export type ChainProductRow = {
  chain: string;
  ean: string;
  name: string;
  brand: string | null;
  category: string | null;
  quantity: string | null;
  unit: string | null;
  minCents: number;
  maxCents: number;
  avgCents: number;
  priceDate: string;
};

type ProductInfo = Pick<ChainProductRow, 'ean' | 'name' | 'brand' | 'category' | 'quantity' | 'unit'>;

type PriceStats = { info: ProductInfo; min: number; max: number; sum: number; count: number };

function toProductInfo(row: PriceRow): ProductInfo | null {
  const ean = row.barcode?.trim() ?? '';
  const name = cleanText(row.name);
  if (!name || !isGtin(ean)) return null;
  return {
    ean,
    name,
    brand: cleanText(row.brand),
    category: cleanText(row.category),
    quantity: cleanText(row.quantity),
    unit: cleanText(row.unit),
  };
}

function addToStats(stats: PriceStats, price: number): void {
  stats.min = Math.min(stats.min, price);
  stats.max = Math.max(stats.max, price);
  stats.sum += price;
  stats.count++;
}

export class ChainAggregator {
  private readonly products = new Map<string, ProductInfo>();
  private readonly stats = new Map<string, PriceStats>();

  constructor(
    readonly chain: string,
    readonly priceDate: string,
  ) {}

  addProduct(row: PriceRow): void {
    const id = row.product_id?.trim();
    const info = toProductInfo(row);
    if (id && info) this.products.set(id, info);
  }

  addPrice(row: PriceRow): void {
    const info = this.products.get(row.product_id?.trim() ?? '');
    const price = shelfPriceCents(row);
    if (!info || price === null) return;
    const stats = this.stats.get(info.ean);
    if (stats) addToStats(stats, price);
    else this.stats.set(info.ean, { info, min: price, max: price, sum: price, count: 1 });
  }

  get size(): number {
    return this.stats.size;
  }

  *rows(): Generator<ChainProductRow> {
    for (const [ean, { info, min, max, sum, count }] of this.stats) {
      yield { ...info, chain: this.chain, ean, minCents: min, maxCents: max, avgCents: Math.round(sum / count), priceDate: this.priceDate };
    }
  }
}
