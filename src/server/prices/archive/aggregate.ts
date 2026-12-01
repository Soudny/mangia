import { parseCents } from '../../../shared/money.js';

/** One chain's price summary for one barcode: what we keep from a daily archive. */
export interface ChainProductRow {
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
}

interface ProductInfo {
  ean: string;
  name: string;
  brand: string | null;
  category: string | null;
  quantity: string | null;
  unit: string | null;
}

interface PriceStats {
  info: ProductInfo;
  min: number;
  max: number;
  sum: number;
  count: number;
}

/**
 * True for a real GTIN (EAN-8, UPC-A, EAN-13, GTIN-14) with a correct check digit. This drops the
 * archive's "<chain>:<product_id>" codes, chain-internal codes and placeholders like 0000000000000,
 * none of which identify the same product across chains.
 */
export function isGtin(code: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(code) || /^0+$/.test(code)) return false;
  let sum = 0;
  for (let i = code.length - 2, weight = 3; i >= 0; i--, weight = 4 - weight) sum += Number(code[i]) * weight;
  return (10 - (sum % 10)) % 10 === Number(code[code.length - 1]);
}

function text(value: string | undefined): string | null {
  const t = value?.trim();
  return t ? t : null;
}

/**
 * Reduces one chain's products.csv and prices.csv (one row per store and product) to one row per
 * barcode with the lowest, highest and average shelf price across the chain's stores.
 *
 * The shelf price is the special price when there is one and it is lower, else the regular price.
 * Rows marked unavailable (available = 0) are ignored, and so are products without a barcode or
 * without any price. Feed every product before the prices.
 */
export class ChainAggregator {
  private readonly products = new Map<string, ProductInfo>();
  private readonly stats = new Map<string, PriceStats>();

  constructor(
    readonly chain: string,
    readonly priceDate: string,
  ) {}

  addProduct(row: Record<string, string>): void {
    const ean = row.barcode?.trim() ?? '';
    const id = row.product_id?.trim();
    const name = text(row.name);
    if (!id || !name || !isGtin(ean)) return;
    this.products.set(id, {
      ean,
      name,
      brand: text(row.brand),
      category: text(row.category),
      quantity: text(row.quantity),
      unit: text(row.unit),
    });
  }

  addPrice(row: Record<string, string>): void {
    if (row.available?.trim() === '0') return;
    const info = this.products.get(row.product_id?.trim() ?? '');
    if (!info) return;
    const regular = parseCents(text(row.price));
    const special = parseCents(text(row.special_price));
    const price = special !== null && (regular === null || special < regular) ? special : regular;
    if (price === null || price === 0) return;

    const s = this.stats.get(info.ean);
    if (!s) {
      // The first product id seen for a barcode names it, when a chain lists one barcode twice.
      this.stats.set(info.ean, { info, min: price, max: price, sum: price, count: 1 });
    } else {
      if (price < s.min) s.min = price;
      if (price > s.max) s.max = price;
      s.sum += price;
      s.count++;
    }
  }

  get size(): number {
    return this.stats.size;
  }

  *rows(): Generator<ChainProductRow> {
    for (const [ean, s] of this.stats) {
      yield {
        chain: this.chain,
        ean,
        name: s.info.name,
        brand: s.info.brand,
        category: s.info.category,
        quantity: s.info.quantity,
        unit: s.info.unit,
        minCents: s.min,
        maxCents: s.max,
        avgCents: Math.round(s.sum / s.count),
        priceDate: this.priceDate,
      };
    }
  }
}

/** Letters folded for search; the same mapping is applied in SQL with translate(). */
export const FOLD_FROM = 'čćđšžàáâäãåèéêëìíîïòóôöõùúûüýÿñ';
export const FOLD_TO = 'ccdszaaaaaaeeeeiiiiooooouuuuyyn';

/** Lowercase without diacritics, for matching names however they are typed. */
export function searchNormalize(value: string): string {
  let out = '';
  for (const ch of value.toLowerCase()) {
    const i = FOLD_FROM.indexOf(ch);
    out += i >= 0 ? FOLD_TO[i] : ch;
  }
  return out;
}
