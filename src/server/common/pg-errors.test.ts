import { describe, expect, it } from 'vitest';
import { describeReferencingTable, findPgError } from './pg-errors.js';

describe('findPgError', () => {
  it('finds a driver error wrapped in a cause chain', () => {
    const pg = { code: '23503', severity: 'ERROR', detail: 'x' };
    expect(findPgError(new Error('wrapped', { cause: pg }))).toBe(pg);
  });

  it('ignores errors without a Postgres code', () => {
    expect(findPgError(new Error('nope'))).toBeNull();
    expect(findPgError({ code: 'ECONNREFUSED' })).toBeNull();
  });
});

describe('describeReferencingTable', () => {
  it('names the referencing table', () => {
    expect(describeReferencingTable('Key (id)=(5) is still referenced from table "variant_lines".')).toBe('a recipe');
    expect(describeReferencingTable('Key (id)=(5) is still referenced from table "odd_table".')).toBe('odd table');
    expect(describeReferencingTable(undefined)).toBeNull();
  });
});
