import { createInterface } from 'node:readline';
import type { Readable } from 'node:stream';

/**
 * Splits one CSV line into fields (comma separator, "double quotes" with "" escapes).
 * Returns null when a quoted field is still open at the end of the line.
 */
export function splitCsvLine(line: string): string[] | null {
  const fields: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      fields.push(field);
      field = '';
    } else {
      field += ch;
    }
  }
  if (quoted) return null;
  fields.push(field);
  return fields;
}

/**
 * Reads a UTF-8 CSV stream whose first line is the header, yielding one object per row keyed by
 * column name. Quoted fields may span lines. Blank lines are skipped.
 */
export async function* readCsv(input: Readable): AsyncGenerator<Record<string, string>> {
  const lines = createInterface({ input, crlfDelay: Infinity });
  let header: string[] | null = null;
  let pending = '';
  for await (const raw of lines) {
    const line = pending ? `${pending}\n${raw}` : raw;
    const fields = splitCsvLine(line);
    if (!fields) {
      pending = line;
      continue;
    }
    pending = '';
    if (!header) {
      header = fields.map((f) => f.trim().replace(/^﻿/, ''));
      continue;
    }
    if (fields.length === 1 && fields[0] === '') continue;
    const row: Record<string, string> = {};
    for (let i = 0; i < header.length; i++) row[header[i]!] = fields[i] ?? '';
    yield row;
  }
}
