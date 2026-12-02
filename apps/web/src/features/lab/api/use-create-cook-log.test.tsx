import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@/shared/api/api-client';
import { labKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useCreateCookLog } from './use-create-cook-log';

const command = { versionId: 3, cookedAt: '2026-11-30', rating: 4, notes: null, choices: [] };

describe('useCreateCookLog', () => {
  it('logs the cook and refreshes the lab', async () => {
    server.use(http.post('/api/lab/cook-logs', () => HttpResponse.json({ id: 11 }, { status: 201 })));
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useCreateCookLog(), { wrapper: Wrapper });

    result.current.mutate(command);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual({ id: 11 });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: labKeys.all });
  });

  it('surfaces the error code from the API', async () => {
    server.use(
      http.post('/api/lab/cook-logs', () =>
        HttpResponse.json({ code: 'choice_logged_twice', message: 'Each choice can only be logged once' }, { status: 400 }),
      ),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useCreateCookLog(), { wrapper: Wrapper });

    result.current.mutate(command);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect((result.current.error as ApiError).code).toBe('choice_logged_twice');
  });
});
