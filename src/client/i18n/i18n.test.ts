import { describe, expect, it } from 'vitest';
import { translateServerMessage } from '../lib/errors';
import { translate, type TFunction } from './i18n';
import { en } from './messages/en';
import { hr } from './messages/hr';

const keys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === 'string' ? [`${prefix}${k}`] : keys(v as object, `${prefix}${k}.`)));

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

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
    expect(translate('hr', 'home.greeting', { name: 'Ana' })).toBe('Bok, Ana');
    expect(translate('en', 'cook.hint', { ingredient: 'Eggs', dishes: 'Frittata' })).toBe('Buy Eggs to unlock Frittata');
  });
});

describe('translateServerMessage', () => {
  const t: TFunction = (key, params) => translate('hr', key, params);

  it('translates known server messages', () => {
    expect(translateServerMessage('That already exists', t)).toBe('To već postoji');
    expect(translateServerMessage('This is still used by a recipe', t)).toBe('Ovo se još koristi: recept');
    expect(translateServerMessage('This would make the recipe contain itself: Pesto → Sauce → Pesto', t)).toBe(
      'Recept bi tako sadržavao sam sebe: Pesto → Sauce → Pesto',
    );
    expect(translateServerMessage('Menu not found', t)).toBe('Nije pronađeno. Možda je obrisano.');
  });

  it('passes unknown messages through', () => {
    expect(translateServerMessage('Something new', t)).toBe('Something new');
  });
});
