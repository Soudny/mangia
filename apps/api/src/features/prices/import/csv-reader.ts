import { createInterface } from 'node:readline';
import type { Readable } from 'node:stream';

export type CsvRow = Record<string, string>;

const QUOTE = '"';
const SEPARATOR = ',';
const BYTE_ORDER_MARK = String.fromCodePoint(0xfe_ff);

export function splitCsvLine(line: string): string[] | null {
  const fields: string[] = [];
  let field = '';
  let isQuoted = false;
  for (let index = 0; index < line.length; index++) {
    const char = line.charAt(index);
    if (char === QUOTE && isQuoted && line.charAt(index + 1) === QUOTE) {
      field += QUOTE;
      index++;
    } else if (char === QUOTE) {
      isQuoted = !isQuoted;
    } else if (char === SEPARATOR && !isQuoted) {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }
  if (isQuoted) return null;
  fields.push(field);
  return fields;
}

const withoutByteOrderMark = (name: string): string => (name.startsWith(BYTE_ORDER_MARK) ? name.slice(1) : name);

const toRow = (header: string[], fields: string[]): CsvRow => Object.fromEntries(header.map((name, index) => [name, fields[index] ?? '']));

const isBlank = (fields: string[]): boolean => fields.length === 1 && fields[0] === '';

export async function* readCsv(input: Readable): AsyncGenerator<CsvRow> {
  let header: string[] | null = null;
  let pending = '';
  for await (const raw of createInterface({ input, crlfDelay: Infinity })) {
    const line = pending ? `${pending}\n${raw}` : raw;
    const fields = splitCsvLine(line);
    pending = fields ? '' : line;
    if (!fields) continue;
    if (header) {
      if (!isBlank(fields)) yield toRow(header, fields);
    } else {
      header = fields.map((name) => withoutByteOrderMark(name.trim()));
    }
  }
}
