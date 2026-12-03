import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { StorePlansResult } from '@mangia/contracts/plan';
import { useStoreComparison } from './use-store-comparison';

const RESULT: StorePlansResult = { plans: [], toBuyCount: 0, unpriced: [], note: null };

describe('useStoreComparison', () => {
  it('compares only when asked, with the chosen options', async () => {
    const requests: string[] = [];
    server.use(
      http.get('/api/shopping-plans/4/store-plans', ({ request }) => {
        requests.push(new URL(request.url).search);
        return HttpResponse.json(RESULT);
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useStoreComparison(4), { wrapper: Wrapper });

    expect(result.current.plans.fetchStatus).toBe('idle');
    act(() => {
      result.current.setMaxStores(3);
      result.current.setVisitCost('1,5');
    });
    act(() => {
      result.current.run();
    });

    await waitFor(() => {
      expect(result.current.plans.data).toEqual(RESULT);
    });
    expect(requests).toEqual([`?${new URLSearchParams({ maxStores: '3', visitCostCents: '150' }).toString()}`]);
  });

  it('compares again when asked twice with the same options', async () => {
    let calls = 0;
    server.use(
      http.get('/api/shopping-plans/4/store-plans', () => {
        calls += 1;
        return HttpResponse.json(RESULT);
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useStoreComparison(4), { wrapper: Wrapper });

    act(() => {
      result.current.run();
    });
    await waitFor(() => {
      expect(calls).toBe(1);
    });
    act(() => {
      result.current.run();
    });
    await waitFor(() => {
      expect(calls).toBe(2);
    });
  });
});
