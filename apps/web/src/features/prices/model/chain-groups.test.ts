import { describe, expect, it } from 'vitest';
import { CHAINS } from '@mangia/contracts/chains';
import { chainsInGroup, toggleChain } from './chain-groups';

describe('chainsInGroup', () => {
  it('keeps only the chains of one group', () => {
    const drugstores = chainsInGroup(CHAINS, 'drugstore').map((chain) => chain.code);

    expect(drugstores).toEqual(['dm', 'bipa']);
  });
});

describe('toggleChain', () => {
  it('adds a chain that is not picked', () => {
    expect([...toggleChain(new Set(['konzum']), 'lidl')]).toEqual(['konzum', 'lidl']);
  });

  it('removes a picked chain without changing the original', () => {
    const picked = new Set(['konzum', 'lidl']);

    expect([...toggleChain(picked, 'konzum')]).toEqual(['lidl']);
    expect(picked.size).toBe(2);
  });
});
