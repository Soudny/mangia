import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import { cookbookDependentKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useCreateIngredient } from './use-create-ingredient';

describe('useCreateIngredient', () => {
  it('creates the ingredient and refreshes everything derived from the cookbook', async () => {
    server.use(http.post('/api/ingredients', () => HttpResponse.json({ id: 5 }, { status: 201 })));
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useCreateIngredient(), { wrapper: Wrapper });

    result.current.mutate({ name: 'Gouda', isStaple: false });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual({ id: 5 });
    for (const queryKey of cookbookDependentKeys) expect(invalidate).toHaveBeenCalledWith({ queryKey });
  });

  it('surfaces the error code from the API', async () => {
    server.use(
      http.post('/api/ingredients', () => HttpResponse.json({ code: 'already_exists', message: 'That already exists' }, { status: 409 })),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useCreateIngredient(), { wrapper: Wrapper });

    result.current.mutate({ name: 'Gouda', isStaple: false });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect((result.current.error as ApiError).code).toBe('already_exists');
  });
});
