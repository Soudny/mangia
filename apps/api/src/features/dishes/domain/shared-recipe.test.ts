import { describe, expect, it } from 'vitest';
import type { LineView } from '@mangia/contracts/dishes';
import { componentIdsOf, firstName, numberedName } from './shared-recipe.js';

const extras = { quantity: null, unit: null, note: null };

describe('componentIdsOf', () => {
  it('finds components in lines and in choices, each once, in order', () => {
    const lines: LineView[] = [
      { kind: 'item', ref: { type: 'ingredient', id: 1, name: 'Flour' }, ...extras },
      { kind: 'item', ref: { type: 'component', id: 7, name: 'Dough' }, ...extras },
      {
        kind: 'slot',
        slotName: 'Sauce',
        ...extras,
        options: [
          { ref: { type: 'component', id: 9, name: 'Pesto' }, tier: 'best', note: null },
          { ref: { type: 'component', id: 7, name: 'Dough' }, tier: 'good', note: null },
          { ref: { type: 'ingredient', id: 2, name: 'Passata' }, tier: 'fallback', note: null },
        ],
      },
    ];

    expect(componentIdsOf(lines)).toEqual([7, 9]);
  });
});

describe('numberedName', () => {
  it('keeps the name for the first copy and numbers the rest', () => {
    expect(numberedName('Tiramisù', 1)).toBe('Tiramisù');
    expect(numberedName('Tiramisù', 2)).toBe('Tiramisù (2)');
  });
});

describe('firstName', () => {
  it('takes the first word, or nothing for a blank name', () => {
    expect(firstName('  Ana Marija Horvat ')).toBe('Ana');
    expect(firstName(' '.repeat(3))).toBeNull();
  });
});
