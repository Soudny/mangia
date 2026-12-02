import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { readCsv, splitCsvLine, type CsvRow } from './csv-reader.js';

async function readAll(chunks: string[]): Promise<CsvRow[]> {
  const rows: CsvRow[] = [];
  for await (const row of readCsv(Readable.from(chunks.map((chunk) => Buffer.from(chunk))))) rows.push(row);
  return rows;
}

describe('splitCsvLine', () => {
  it('splits quoted fields with commas and escaped quotes', () => {
    expect(splitCsvLine('10,"Voda, gazirana",Saguaro,"1,5"')).toEqual(['10', 'Voda, gazirana', 'Saguaro', '1,5']);
    expect(splitCsvLine('"say ""hi""",,x')).toEqual(['say "hi"', '', 'x']);
  });

  it('reports a quoted field left open', () => {
    expect(splitCsvLine('"open')).toBeNull();
  });
});

describe('readCsv', () => {
  it('reads rows keyed by the header, across chunk and line breaks', async () => {
    expect(await readAll(['a,b\r\n1,"x\n', 'y"\r\n\r\n2,'])).toEqual([
      { a: '1', b: 'x\ny' },
      { a: '2', b: '' },
    ]);
  });

  it('drops a byte order mark from the header', async () => {
    expect(await readAll(['\uFEFFname\nGouda\n'])).toEqual([{ name: 'Gouda' }]);
  });
});
