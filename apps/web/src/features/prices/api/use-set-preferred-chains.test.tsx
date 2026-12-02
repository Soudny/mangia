import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@/shared/api/api-client';
import { planKeys, priceKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useSetPreferredChains } from './use-set-preferred-chains';

describe('useSetPreferredChains', () => {
  it('saves the chains and refreshes prices and plans', async () => {
    const saved = vi.fn();
    server.use(
      http.put('/api/stores/chains', async ({ request }) => {
        saved(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useSetPreferredChains(), { wrapper: Wrapper });

    result.current.mutate({ chains: ['konzum', 'lidl'] });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(saved).toHaveBeenCalledWith({ chains: ['konzum', 'lidl'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: priceKeys.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: planKeys.all });
  });

  it('surfaces the error code from the API', async () => {
    server.use(
      http.put('/api/stores/chains', () => HttpResponse.json({ code: 'invalid_input', message: 'Invalid input' }, { status: 400 })),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useSetPreferredChains(), { wrapper: Wrapper });

    result.current.mutate({ chains: ['konzum'] });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect((result.current.error as ApiError).code).toBe('invalid_input');
  });
});
