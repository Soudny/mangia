import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { planKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useSetPantry } from './use-set-pantry';

describe('useSetPantry', () => {
  it('replaces the pantry and refreshes every plan', async () => {
    let body: unknown;
    server.use(
      http.put('/api/pantry', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useSetPantry(), { wrapper: Wrapper });

    result.current.mutate({ ingredientIds: [1, 2], componentIds: [7] });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(body).toEqual({ ingredientIds: [1, 2], componentIds: [7] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: planKeys.all });
  });
});
