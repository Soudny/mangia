import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { CHAINS } from '@mangia/contracts/chains';
import type { PreferredChainsDetails } from '@mangia/contracts/prices';
import { useChainSelection } from './use-chain-selection';

const details: PreferredChainsDetails = { chains: [...CHAINS], selected: ['konzum'], effective: ['konzum'], isUsingAll: false };

const renderSelection = (initial: PreferredChainsDetails = details) => {
  const { Wrapper } = createWrapper();
  return renderHook(({ current }) => useChainSelection(current), { wrapper: Wrapper, initialProps: { current: initial } });
};

describe('useChainSelection', () => {
  it('starts from the saved chains', () => {
    const { result } = renderSelection();

    expect([...result.current.picked]).toEqual(['konzum']);
  });

  it('toggles, picks all and clears', () => {
    const { result } = renderSelection();

    act(() => {
      result.current.toggle('lidl');
    });
    expect([...result.current.picked]).toEqual(['konzum', 'lidl']);

    act(() => {
      result.current.selectAll();
    });
    expect(result.current.picked.size).toBe(CHAINS.length);

    act(() => {
      result.current.clear();
    });
    expect(result.current.picked.size).toBe(0);
  });

  it('shows the refetched chains once saved', async () => {
    server.use(http.put('/api/stores/chains', () => new HttpResponse(null, { status: 204 })));
    const { result, rerender } = renderSelection();

    act(() => {
      result.current.toggle('lidl');
    });
    act(() => {
      result.current.save();
    });
    rerender({ current: { ...details, selected: ['konzum', 'lidl'], effective: ['konzum', 'lidl'] } });

    await waitFor(() => {
      expect(result.current.wasSaved).toBe(true);
    });
    expect([...result.current.picked]).toEqual(['konzum', 'lidl']);

    act(() => {
      result.current.toggle('konzum');
    });
    expect(result.current.wasSaved).toBe(false);
  });
});
