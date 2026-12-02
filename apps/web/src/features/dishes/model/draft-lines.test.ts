import { describe, expect, it } from 'vitest';
import type { NamedRef } from '@mangia/contracts/cookbook';
import type { LineView } from '@mangia/contracts/dishes';
import { emptyItem, emptySlot, toDrafts, type DraftLine } from './draft-lines';
import { fromDrafts } from './from-drafts';

const basil: NamedRef = { type: 'ingredient', id: 1, name: 'Basil' };
const pesto: NamedRef = { type: 'component', id: 20, name: 'Pesto' };

const VIEWS: LineView[] = [
  { kind: 'item', ref: basil, quantity: 2.5, unit: 'g', note: null },
  { kind: 'slot', slotName: 'Sauce', quantity: null, unit: null, note: 'warm', options: [{ ref: pesto, tier: 'best', note: null }] },
];

const itemWithQuantity = (quantity: string): DraftLine => ({ ...emptyItem(), ref: basil, quantity });

describe('toDrafts', () => {
  it('turns lines into editable text drafts with unique keys', () => {
    const drafts = toDrafts(VIEWS);

    expect(drafts[0]).toMatchObject({ kind: 'item', ref: basil, quantity: '2.5', unit: 'g', note: '' });
    expect(drafts[1]).toMatchObject({
      kind: 'slot',
      slotName: 'Sauce',
      quantity: '',
      note: 'warm',
      options: [{ ref: pesto, tier: 'best', note: '' }],
    });
    expect(new Set(drafts.map((draft) => draft.key)).size).toBe(2);
  });
});

describe('fromDrafts', () => {
  it('round-trips lines back to input', () => {
    expect(fromDrafts(toDrafts(VIEWS))).toEqual({
      lines: [
        { kind: 'item', ref: { type: 'ingredient', id: 1 }, quantity: 2.5, unit: 'g', note: null },
        {
          kind: 'slot',
          slotName: 'Sauce',
          quantity: null,
          unit: null,
          note: 'warm',
          options: [{ ref: { type: 'component', id: 20 }, tier: 'best', note: null }],
        },
      ],
    });
  });

  it('reads decimal commas and drops quantities that are not positive', () => {
    expect(fromDrafts([itemWithQuantity('1,5'), itemWithQuantity('0'), itemWithQuantity('abc'), itemWithQuantity(' ')])).toMatchObject({
      lines: [{ quantity: 1.5 }, { quantity: null }, { quantity: null }, { quantity: null }],
    });
  });

  it('reports an item without an ingredient', () => {
    expect(fromDrafts([emptyItem()])).toEqual({ problem: 'missingRef' });
  });

  it('reports a choice without a name or options', () => {
    expect(fromDrafts([emptySlot()])).toEqual({ problem: 'missingChoiceName' });
  });

  it('reports a choice with an empty option', () => {
    const slot = emptySlot();
    if (slot.kind !== 'slot') throw new Error('expected a slot');
    const [first, second] = slot.options;
    const draft: DraftLine = { ...slot, slotName: 'Cheese', options: [{ ...first!, ref: basil }, second!] };

    expect(fromDrafts([draft])).toEqual({ problem: 'missingRef' });
  });
});
