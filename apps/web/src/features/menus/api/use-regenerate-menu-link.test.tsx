import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { menuKeys } from '@/shared/api/query-keys';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useRegenerateMenuLink } from './use-regenerate-menu-link';

describe('useRegenerateMenuLink', () => {
  it('replaces the link and refetches the menus to show it', async () => {
    server.use(http.post('/api/menus/3/new-link', () => new HttpResponse(null, { status: 204 })));
    const { queryClient, Wrapper } = createWrapper();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useRegenerateMenuLink(), { wrapper: Wrapper });

    result.current.mutate(3);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: menuKeys.all });
  });
});
