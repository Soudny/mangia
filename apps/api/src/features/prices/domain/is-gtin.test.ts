import { describe, expect, it } from 'vitest';
import { isGtin } from './is-gtin.js';

describe('isGtin', () => {
  it('accepts real barcodes', () => {
    for (const code of ['3856021300547', '90003714', '4304493256903', '036000291452']) expect(isGtin(code)).toBe(true);
  });

  it('rejects placeholders, bad check digits and chain codes', () => {
    for (const code of ['3856021300548', '0000000000000', '01310113', '123', 'konzum:1', '3856021300547x'])
      expect(isGtin(code)).toBe(false);
  });
});
