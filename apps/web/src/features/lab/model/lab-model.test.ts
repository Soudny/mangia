import { describe, expect, it } from 'vitest';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import type { CookLogDetails, MatchupDetails } from '@mangia/contracts/lab';
import { defaultChoices, defaultVersionId, slotLines, toLoggedChoices } from './choice-defaults';
import { describeMatchup } from './describe-matchup';

const option = (id: number, name: string, tier: 'best' | 'good' | 'fallback' | 'no') => ({
  ref: { type: 'ingredient' as const, id, name },
  tier,
  note: null,
});

const lines: VersionDetails['lines'] = [
  { kind: 'item', ref: { type: 'ingredient', id: 9, name: 'Salt' }, quantity: null, unit: null, note: null },
  {
    kind: 'slot',
    slotName: 'Cheese',
    quantity: null,
    unit: null,
    note: null,
    options: [option(1, 'Edam', 'no'), option(2, 'Gouda', 'good')],
  },
  { kind: 'slot', slotName: 'Herb', quantity: null, unit: null, note: null, options: [option(3, 'Basil', 'no')] },
];

describe('choice defaults', () => {
  it('picks the first usable option of each choice, falling back to the first one', () => {
    const slots = slotLines({ lines } as VersionDetails);

    expect(defaultChoices(slots)).toEqual({ Cheese: 'ingredient:2', Herb: 'ingredient:3' });
  });

  it('prefers the main version of a dish', () => {
    const dish = { mainVersionId: null, versions: [{ id: 4 }, { id: 5 }] } as DishDetails;

    expect(defaultVersionId(dish)).toBe(4);
    expect(defaultVersionId({ ...dish, mainVersionId: 5 })).toBe(5);
    expect(defaultVersionId(undefined)).toBeNull();
  });

  it('turns picked options into logged choices', () => {
    expect(toLoggedChoices({ Cheese: 'component:7', Herb: '' })).toEqual([{ slotName: 'Cheese', ref: { type: 'component', id: 7 } }]);
  });
});

const log = (id: number, versionName: string) => ({ id, cookedAt: '2026-11-30', versionName }) as CookLogDetails;
const matchup = (winner: MatchupDetails['winner']) => ({ cookLogAId: 1, cookLogBId: 2, winner }) as MatchupDetails;

describe('describeMatchup', () => {
  const logs = new Map([
    [1, log(1, 'Classic')],
    [2, log(2, 'Spicy')],
  ]);

  it('names the winner first', () => {
    expect(describeMatchup(matchup('b'), logs)).toMatchObject({ isDraw: false, winner: expect.stringContaining('Spicy') as string });
  });

  it('reports a draw with both cooks', () => {
    expect(describeMatchup(matchup('draw'), logs)).toMatchObject({ isDraw: true, a: expect.stringContaining('Classic') as string });
  });
});
