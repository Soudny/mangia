import { describe, expect, it } from 'vitest';
import { langFromHeader } from './lang.js';

describe('langFromHeader', () => {
  it('takes the first of the app’s languages, Croatian when none is asked for', () => {
    expect(langFromHeader('en')).toBe('en');
    expect(langFromHeader('de-DE,en-GB;q=0.9,hr;q=0.8')).toBe('en');
    expect(langFromHeader('sr-Latn,en;q=0.5')).toBe('hr');
    expect(langFromHeader(undefined)).toBe('hr');
    expect(langFromHeader('fr')).toBe('hr');
  });
});
