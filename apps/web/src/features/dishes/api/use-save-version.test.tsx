import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import { cookbookDependentKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { LineInput } from '@mangia/contracts/dishes';
import { useSaveVersion } from './use-save-version';

const LINES: LineInput[] = [{ kind: 'item', ref: { type: 'ingredient', id: 1 }, quantity: 2, unit: 'g', note: null }];

describe('useSaveVersion', () => {
  it('saves the details, then the lines, and refreshes the cookbook', async () => {
    const calls: { method: string; body: unknown }[] = [];
    server.use(
      http.patch('/api/versions/5', async ({ request }) => {
        calls.push({ method: 'PATCH', body: await request.json() });
        return new HttpResponse(null, { status: 204 });
      }),
      http.put('/api/versions/5/lines', async ({ request }) => {
        calls.push({ method: 'PUT', body: await request.json() });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useSaveVersion(), { wrapper: Wrapper });

    result.current.mutate({ id: 5, changes: { name: 'Spicy' }, lines: LINES });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(calls).toEqual([
      { method: 'PATCH', body: { name: 'Spicy' } },
      { method: 'PUT', body: { lines: LINES } },
    ]);
    for (const queryKey of cookbookDependentKeys) expect(invalidate).toHaveBeenCalledWith({ queryKey });
  });

  it('surfaces a recipe loop with its path', async () => {
    server.use(
      http.patch('/api/versions/5', () => new HttpResponse(null, { status: 204 })),
      http.put('/api/versions/5/lines', () =>
        HttpResponse.json({ code: 'recipe_loop', message: 'Loop', params: { path: 'Pesto → Sauce → Pesto' } }, { status: 400 }),
      ),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useSaveVersion(), { wrapper: Wrapper });

    result.current.mutate({ id: 5, changes: {}, lines: LINES });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect((result.current.error as ApiError).params).toEqual({ path: 'Pesto → Sauce → Pesto' });
  });
});
