import { describe, expect, it } from 'vitest';
import { centsToDecimal, parseCents } from './money.js';

describe('parseCents', () => {
  it('parses decimal strings without floating point', () => {
    expect(parseCents('4.99')).toBe(499);
    expect(parseCents('0.29')).toBe(29);
    expect(parseCents('1.1')).toBe(110);
    expect(parseCents('5')).toBe(500);
    expect(parseCents('5.')).toBe(500);
    expect(parseCents('12.30')).toBe(1230);
    // 0.29 * 100 is 28.999999999999996 in floating point
    expect(parseCents('0.29')).not.toBe(28);
  });

  it('accepts a decimal comma and surrounding spaces', () => {
    expect(parseCents(' 4,99 ')).toBe(499);
  });

  it('rounds extra decimals half up', () => {
    expect(parseCents('1.295')).toBe(130);
    expect(parseCents('1.294')).toBe(129);
    expect(parseCents('0.999')).toBe(100);
  });

  it('accepts numbers', () => {
    expect(parseCents(4.99)).toBe(499);
    expect(parseCents(0.29)).toBe(29);
    expect(parseCents(3)).toBe(300);
    expect(parseCents(1e-7)).toBe(0);
  });

  it('rejects invalid values', () => {
    for (const v of ['', 'abc', '-1.00', '1.2.3', '1e3', null, undefined, Number.NaN, -1, Infinity]) {
      expect(parseCents(v as string)).toBeNull();
    }
  });
});

describe('centsToDecimal', () => {
  it('formats cents', () => {
    expect(centsToDecimal(499)).toBe('4.99');
    expect(centsToDecimal(5)).toBe('0.05');
    expect(centsToDecimal(-250)).toBe('-2.50');
  });
});
