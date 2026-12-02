import { parseCents } from '@mangia/contracts/money';

export type PriceRow = Record<string, string | undefined>;

export const cleanText = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === '' ? null : trimmed;
};

export function shelfPriceCents(row: PriceRow): number | null {
  if (row.available?.trim() === '0') return null;
  const regular = parseCents(cleanText(row.price));
  const special = parseCents(cleanText(row.special_price));
  const price = special !== null && (regular === null || special < regular) ? special : regular;
  return price === 0 ? null : price;
}
