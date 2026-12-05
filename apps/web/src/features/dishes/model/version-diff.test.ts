import { describe, expect, it } from 'vitest';
import type { LineView } from '@mangia/contracts/dishes';
import { diffIngredients, diffMethod, hasDifferences } from './version-diff';

const item = (id: number, name: string, quantity: number | null = null, unit: string | null = null): LineView => ({
  kind: 'item',
  ref: { type: 'ingredient', id, name },
  quantity,
  unit,
  note: null,
});

const PHOTO = '0f8fad5b-d9cb-469f-a165-70867728950e';

const step = (text: string) => ({ text, images: [], waitMinutes: 0 });

const choice = (tier: 'best' | 'good'): LineView => ({
  kind: 'slot',
  slotName: 'Cheese',
  quantity: 100,
  unit: 'g',
  note: null,
  options: [{ ref: { type: 'ingredient', id: 9, name: 'Gouda' }, tier, note: null }],
});

describe('diffIngredients', () => {
  it('marks lines as the same, changed or added, and lists those taken out', () => {
    const original = [item(1, 'Flour', 500, 'g'), item(2, 'Salt'), item(3, 'Sugar', 20, 'g')];
    const variation = [item(1, 'Flour', 450, 'g'), item(2, 'Salt'), item(4, 'Honey', 2, 'tbsp')];

    const diff = diffIngredients(variation, original);

    expect(diff.lines.map((line) => line.change)).toEqual(['changed', 'same', 'added']);
    expect(diff.lines[0]).toMatchObject({ original: { quantity: 500 } });
    expect(diff.removed).toEqual([original[2]]);
  });

  it('sees a choice whose options changed as changed', () => {
    expect(diffIngredients([choice('good')], [choice('best')]).lines[0]?.change).toBe('changed');
    expect(diffIngredients([choice('best')], [choice('best')]).lines[0]?.change).toBe('same');
  });
});

describe('diffMethod', () => {
  it('lines up the steps both have and marks the rest', () => {
    const original = '1. Mix.\n2. Knead. [wait 1h]\n3. Bake at 220.\n4. Cool.';
    const variation = `1. Mix.\n2. Knead. [wait 1h]\n3. Bake at 250.\n4. Brush with oil.\n5. Cool. ![](image:${PHOTO})`;

    const diff = diffMethod(variation, original);

    expect(diff).toEqual({
      kind: 'steps',
      steps: [
        { change: 'same', step: step('Mix.') },
        { change: 'same', step: { text: 'Knead.', images: [], waitMinutes: 60 } },
        { change: 'changed', step: step('Bake at 250.'), original: step('Bake at 220.') },
        { change: 'added', step: step('Brush with oil.') },
        { change: 'same', step: { text: 'Cool.', images: [{ kind: 'stored', id: PHOTO }], waitMinutes: 0 } },
      ],
    });
  });

  it('pairs a rewritten step with the one it resembles, not with its neighbour', () => {
    const diff = diffMethod('1. Mix.\n2. Bake at 250.', '1. Mix.\n2. Rest.\n3. Bake at 220.');

    expect(diff.kind === 'steps' ? diff.steps.map((entry) => entry.change) : []).toEqual(['same', 'removed', 'changed']);
  });

  it('keeps a removed step where it was', () => {
    const diff = diffMethod('1. Mix.\n2. Bake.', '1. Mix.\n2. Rest.\n3. Bake.');

    expect(diff.kind === 'steps' ? diff.steps.map((entry) => entry.change) : []).toEqual(['same', 'removed', 'same']);
  });

  it('compares a method written as free text as a whole', () => {
    expect(diffMethod('Mix and bake.', 'Mix and bake.')).toMatchObject({ kind: 'text', isChanged: false });
    expect(diffMethod('Mix and fry.', 'Mix and bake.')).toEqual({ kind: 'text', isChanged: true, original: 'Mix and bake.' });
  });
});

describe('hasDifferences', () => {
  it('is false only when nothing changed', () => {
    const lines = [item(1, 'Flour')];
    expect(hasDifferences(diffIngredients(lines, lines), diffMethod('1. Mix.', '1. Mix.'))).toBe(false);
    expect(hasDifferences(diffIngredients(lines, []), diffMethod('1. Mix.', '1. Mix.'))).toBe(true);
  });
});
