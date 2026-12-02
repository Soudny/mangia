import { describe, expect, it } from 'vitest';
import type { ChoiceSnapshot } from '@mangia/contracts/lab';
import { optionRecords } from './option-records.js';

const pick = (slotName: string, id: number, name: string): ChoiceSnapshot => ({ slotName, ref: { type: 'ingredient', id, name } });
const dukat = (slot = 'Cheese') => pick(slot, 1, 'Dukat Gouda');
const store = (slot = 'Cheese') => pick(slot, 2, 'Store Gouda');

describe('optionRecords', () => {
  it('counts a win and a loss when options differ', () => {
    const records = optionRecords([{ winner: 'a', a: [dukat()], b: [store()] }]);
    expect(records).toEqual([
      {
        slotName: 'Cheese',
        options: [
          { ref: dukat().ref, wins: 1, losses: 0, draws: 0 },
          { ref: store().ref, wins: 0, losses: 1, draws: 0 },
        ],
      },
    ]);
  });

  it('credits b when b wins', () => {
    const [cheese] = optionRecords([{ winner: 'b', a: [dukat()], b: [store()] }]);
    expect(cheese!.options.find((o) => o.ref.id === 2)).toMatchObject({ wins: 1, losses: 0 });
    expect(cheese!.options.find((o) => o.ref.id === 1)).toMatchObject({ wins: 0, losses: 1 });
  });

  it('counts draws for both options', () => {
    const [cheese] = optionRecords([{ winner: 'draw', a: [dukat()], b: [store()] }]);
    expect(cheese!.options.map((o) => o.draws)).toEqual([1, 1]);
  });

  it('ignores choices where both cooks used the same option', () => {
    expect(optionRecords([{ winner: 'a', a: [dukat()], b: [dukat()] }])).toEqual([]);
  });

  it('matches choice names case-insensitively', () => {
    const [cheese] = optionRecords([{ winner: 'a', a: [dukat('Cheese')], b: [store('  cheese ')] }]);
    expect(cheese!.options).toHaveLength(2);
  });

  it('ignores choices that only one cook has', () => {
    expect(optionRecords([{ winner: 'a', a: [dukat('Cheese')], b: [store('Topping')] }])).toEqual([]);
  });

  it('only credits the choices that differed', () => {
    const records = optionRecords([
      {
        winner: 'a',
        a: [dukat(), pick('Pasta', 10, 'Barilla')],
        b: [store(), pick('Pasta', 10, 'Barilla')],
      },
    ]);
    expect(records.map((r) => r.slotName)).toEqual(['Cheese']);
  });

  it('accumulates across matchups and sorts by wins', () => {
    const records = optionRecords([
      { winner: 'a', a: [dukat()], b: [store()] },
      { winner: 'b', a: [store()], b: [dukat()] },
      { winner: 'draw', a: [dukat()], b: [store()] },
      { winner: 'a', a: [store()], b: [pick('Cheese', 3, 'Edam')] },
    ]);
    expect(records[0]!.options).toEqual([
      { ref: dukat().ref, wins: 2, losses: 0, draws: 1 },
      { ref: store().ref, wins: 1, losses: 2, draws: 1 },
      { ref: { type: 'ingredient', id: 3, name: 'Edam' }, wins: 0, losses: 1, draws: 0 },
    ]);
  });
});
