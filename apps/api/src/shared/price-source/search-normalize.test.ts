import { describe, expect, it } from 'vitest';
import { searchNormalize } from './search-normalize.js';

describe('searchNormalize', () => {
  it('lowercases and drops Croatian diacritics', () => {
    expect(searchNormalize('ČIPI Čips Đumbir Šećer Žitarice')).toBe('cipi cips dumbir secer zitarice');
  });
});
