import { describe, expect, it } from 'vitest';
import { en } from './messages/en';
import { hr } from './messages/hr';
import { translate } from './translate';

const keys = (catalog: object, prefix = ''): string[] =>
  Object.entries(catalog).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : keys(value as object, `${prefix}${key}.`),
  );

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe('message catalogs', () => {
  it('Croatian has exactly the English keys', () => {
    expect(keys(hr).sort()).toEqual(keys(en).sort());
  });

  it('uses the same placeholders in both languages', () => {
    for (const key of keys(en)) {
      expect(placeholders(translate('hr', key)), key).toEqual(placeholders(translate('en', key)));
    }
  });

  it('interpolates parameters', () => {
    expect(translate('hr', 'dishes.main', { name: 'Ana' })).toBe('Glavna: Ana');
    expect(translate('en', 'cook.toBuyList', { items: 'Eggs, Milk' })).toBe('To buy: Eggs, Milk');
  });
});
