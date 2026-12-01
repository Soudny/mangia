import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { ChainAggregator, isGtin, searchNormalize } from './aggregate.js';
import { readCsv, splitCsvLine } from './csv.js';

async function rows(text: string): Promise<Record<string, string>[]> {
  const out: Record<string, string>[] = [];
  for await (const r of readCsv(Readable.from([Buffer.from(text)]))) out.push(r);
  return out;
}

describe('CSV', () => {
  it('splits quoted fields with commas and escaped quotes', () => {
    expect(splitCsvLine('10,"Voda, gazirana",Saguaro,"1,5"')).toEqual(['10', 'Voda, gazirana', 'Saguaro', '1,5']);
    expect(splitCsvLine('"say ""hi""",,x')).toEqual(['say "hi"', '', 'x']);
    expect(splitCsvLine('"open')).toBeNull();
  });

  it('reads rows keyed by the header, across chunk and line breaks', async () => {
    const stream = Readable.from([Buffer.from('a,b\r\n1,"x\n'), Buffer.from('y"\r\n\r\n2,')]);
    const out: Record<string, string>[] = [];
    for await (const r of readCsv(stream)) out.push(r);
    expect(out).toEqual([
      { a: '1', b: 'x\ny' },
      { a: '2', b: '' },
    ]);
  });
});

describe('ChainAggregator', () => {
  const products = `product_id,barcode,name,brand,category,unit,quantity
1,3856021300547,Gouda 400 g,Dukat,,g,400
2,konzum:2,No barcode,,,,
3,4056489074205,Mlijeko,,,,
4,3856021300547,Gouda dup,Dukat,,g,400
5,4062300020313,Never priced,,,,
6,0000000000000,Placeholder,,,,
`;
  const prices = `store_id,product_id,price,unit_price,best_price_30,anchor_price,special_price,available
s1,1,5.49,,,,4.99,
s2,1,5.29,,,,,1
s3,1,1.00,,,,,0
s1,2,9.99,,,,,
s1,3,"1,19",,,,,
s1,4,6.00,,,,,
s1,6,1.32,,,,,
s2,3,1.29,,,,2.00,
`;

  async function aggregate() {
    const agg = new ChainAggregator('konzum', '2026-11-30');
    for (const r of await rows(products)) agg.addProduct(r);
    for (const r of await rows(prices)) agg.addPrice(r);
    return [...agg.rows()];
  }

  it('keeps one row per barcode with min, max and average shelf price', async () => {
    const out = await aggregate();
    expect(out).toHaveLength(2);
    const gouda = out.find((r) => r.ean === '3856021300547')!;
    // 4.99 (special), 5.29, 6.00 (second product id, same barcode); the unavailable 1.00 is ignored.
    expect(gouda).toMatchObject({ name: 'Gouda 400 g', brand: 'Dukat', minCents: 499, maxCents: 600, avgCents: 543 });
    expect(gouda.priceDate).toBe('2026-11-30');
  });

  it('ignores a special price that is higher than the regular one', async () => {
    const milk = (await aggregate()).find((r) => r.ean === '4056489074205')!;
    expect(milk).toMatchObject({ minCents: 119, maxCents: 129, avgCents: 124, brand: null });
  });

  it('drops products without a barcode or without prices', async () => {
    const eans = (await aggregate()).map((r) => r.ean);
    expect(eans).not.toContain('konzum:2');
    expect(eans).not.toContain('4062300020313');
    expect(eans).not.toContain('0000000000000');
  });
});

describe('isGtin', () => {
  it('accepts real barcodes and rejects placeholders and bad check digits', () => {
    for (const ok of ['3856021300547', '90003714', '4304493256903', '036000291452']) expect(isGtin(ok)).toBe(true);
    for (const bad of ['3856021300548', '0000000000000', '01310113', '123', 'konzum:1', '3856021300547x']) {
      expect(isGtin(bad)).toBe(false);
    }
  });
});

describe('searchNormalize', () => {
  it('lowercases and drops Croatian diacritics', () => {
    expect(searchNormalize('ČIPI Čips Đumbir Šećer Žitarice')).toBe('cipi cips dumbir secer zitarice');
  });
});
