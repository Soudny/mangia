import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { ShoppingPlanResult } from '@mangia/contracts/plan';
import { useShoppingOptions } from './use-shopping-options';

const RESULT: ShoppingPlanResult = {
  plans: [],
  toBuy: [],
  unpriced: [],
  chainsUsed: ['konzum'],
  isUsingAllChains: false,
  note: null,
  problems: [],
};

describe('useShoppingOptions', () => {
  it('plans only when asked, with the chosen options', async () => {
    const requests: string[] = [];
    server.use(
      http.get('/api/plan/shopping', ({ request }) => {
        requests.push(new URL(request.url).search);
        return HttpResponse.json(RESULT);
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useShoppingOptions([4, 9]), { wrapper: Wrapper });

    expect(result.current.plan.fetchStatus).toBe('idle');
    act(() => {
      result.current.setMaxStores(3);
      result.current.setVisitCost('1,5');
    });
    act(() => {
      result.current.run();
    });

    await waitFor(() => {
      expect(result.current.plan.data).toEqual(RESULT);
    });
    expect(requests).toEqual([`?${new URLSearchParams({ dishIds: '4,9', maxStores: '3', visitCostCents: '150' }).toString()}`]);
  });

  it('plans again when asked twice with the same options', async () => {
    let calls = 0;
    server.use(
      http.get('/api/plan/shopping', () => {
        calls += 1;
        return HttpResponse.json(RESULT);
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useShoppingOptions([4]), { wrapper: Wrapper });

    act(() => {
      result.current.run();
    });
    await waitFor(() => {
      expect(result.current.plan.isSuccess).toBe(true);
    });
    act(() => {
      result.current.run();
    });

    await waitFor(() => {
      expect(calls).toBe(2);
    });
  });
});
