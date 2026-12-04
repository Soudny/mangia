import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { MenuDetails } from '@mangia/contracts/menus';
import { useMenuEditor } from './use-menu-editor';

const menu: MenuDetails = {
  id: 3,
  name: 'Lunch',
  description: null,
  isPublic: false,
  publicSlug: 'abcdefghjk',
  dishCount: 1,
  newOrderCount: 0,
  dishes: [
    { id: 1, name: 'Soup', description: null, course: 'soup', imageId: null },
    { id: 2, name: 'Stew', description: null, course: 'main', imageId: null },
  ],
};

describe('useMenuEditor', () => {
  it('saves the details, then the dishes, and drops the draft', async () => {
    const requests: { method: string; body: unknown }[] = [];
    server.use(
      http.patch('/api/menus/3', async ({ request }) => {
        requests.push({ method: 'PATCH', body: await request.json() });
        return new HttpResponse(null, { status: 204 });
      }),
      http.put('/api/menus/3/dishes', async ({ request }) => {
        requests.push({ method: 'PUT', body: await request.json() });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useMenuEditor(menu, []), { wrapper: Wrapper });
    expect(result.current.isDirty).toBe(false);

    act(() => {
      result.current.remove(1);
    });
    act(() => {
      result.current.changeMeta({ name: '  ', description: 'Pick one' });
    });
    expect(result.current.isDirty).toBe(true);

    act(() => {
      result.current.save();
    });

    await waitFor(() => {
      expect(result.current.wasSaved).toBe(true);
    });
    expect(result.current.isDirty).toBe(false);
    expect(requests).toEqual([
      { method: 'PATCH', body: { name: 'Lunch', description: 'Pick one' } },
      { method: 'PUT', body: { dishIds: [2] } },
    ]);
  });
});
