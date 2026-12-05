import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { SubmitEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useCookLogForm } from './use-cook-log-form';

const option = (id: number, name: string, tier: string) => ({ ref: { type: 'ingredient', id, name }, tier, note: null });

const version = (id: number, name: string, isMain: boolean) => ({
  id,
  name,
  status: 'active',
  servings: null,
  makeAheadMinutes: null,
  parentVersionId: null,
  isMain,
  createdAt: '2026-11-01T10:00:00Z',
});

const dish = {
  id: 4,
  name: 'Pasta',
  description: null,
  kind: 'dish',
  course: null,
  mainVersionId: 7,
  mainVersionName: 'Classic',
  versionCount: 2,
  storeBought: null,
  imageId: null,
  leadMinutes: 0,
  sourceUrl: null,
  versions: [version(6, 'Old', false), version(7, 'Classic', true)],
  usedBy: [],
};

const versionDetails = {
  ...version(7, 'Classic', true),
  dishId: 4,
  dishName: 'Pasta',
  dishKind: 'dish',
  instructions: '',
  parentVersionName: null,
  timing: { waitMinutes: 0, makeAheadMinutes: null, leadMinutes: 0, components: [] },
  lines: [
    {
      kind: 'slot',
      slotName: 'Cheese',
      quantity: null,
      unit: null,
      note: null,
      options: [option(1, 'Edam', 'no'), option(2, 'Gouda', 'best')],
    },
  ],
};

const submitEvent = () => ({ preventDefault: vi.fn(), persist: vi.fn() }) as unknown as SubmitEvent<HTMLFormElement>;

describe('useCookLogForm', () => {
  it('logs the main version with the best usable option of each choice', async () => {
    const posted = vi.fn();
    server.use(
      http.get('/api/dishes/4', () => HttpResponse.json(dish)),
      http.get('/api/versions/7', () => HttpResponse.json(versionDetails)),
      http.post('/api/lab/cook-logs', async ({ request }) => {
        posted(await request.json());
        return HttpResponse.json({ id: 1 }, { status: 201 });
      }),
    );
    const onLogged = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useCookLogForm({ fixedDishId: 4, onLogged }), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.slots).toHaveLength(1);
    });
    expect(result.current.versionId).toBe(7);
    expect(result.current.choices).toEqual({ Cheese: 'ingredient:2' });

    act(() => {
      result.current.pickChoice('Cheese', 'ingredient:1');
      result.current.setRating(4);
    });
    act(() => {
      result.current.submit(submitEvent());
    });

    await waitFor(() => {
      expect(onLogged).toHaveBeenCalledWith(4);
    });
    expect(posted).toHaveBeenCalledWith(
      expect.objectContaining({ versionId: 7, rating: 4, choices: [{ slotName: 'Cheese', ref: { type: 'ingredient', id: 1 } }] }),
    );
    expect(result.current.rating).toBeNull();
  });

  it('cannot submit before a dish is picked', () => {
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useCookLogForm({}), { wrapper: Wrapper });

    expect(result.current.canSubmit).toBe(false);
  });
});
