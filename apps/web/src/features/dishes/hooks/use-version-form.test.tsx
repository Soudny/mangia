import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { useVersionForm } from './use-version-form';

const VERSION: VersionDetails = {
  id: 5,
  name: 'Original',
  status: 'active',
  servings: 2,
  makeAheadMinutes: null,
  parentVersionId: null,
  isMain: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  dishId: 1,
  dishName: 'Curry',
  dishKind: 'dish',
  instructions: '1. Stir in the cream.',
  parentVersionName: null,
  lines: [{ kind: 'item', ref: { type: 'ingredient', id: 1, name: 'Cream' }, quantity: 1, unit: 'dl', note: null }],
  timing: { waitMinutes: 0, makeAheadMinutes: null, leadMinutes: 0, components: [] },
};

const REVISED = {
  servings: 4,
  makeAheadMinutes: null,
  instructions: '1. Stir in the coconut milk.',
  lines: [{ kind: 'item', item: { ref: null, name: 'Coconut milk', isStaple: false }, quantity: 2, unit: 'dl', note: null }],
};

const reviseWith = async (answer: object, onSaved = vi.fn()) => {
  let asked: unknown;
  server.use(
    http.post('/api/versions/5/revision', async ({ request }) => {
      asked = await request.json();
      return HttpResponse.json(answer);
    }),
  );
  const { Wrapper } = createWrapper();
  const { result } = renderHook(() => useVersionForm(VERSION, onSaved), { wrapper: Wrapper });
  act(() => {
    result.current.revision.changeRequest('Coconut milk, for 4');
  });
  act(() => {
    result.current.revision.send();
  });
  await waitFor(() => {
    expect(result.current.revision.reply).not.toBeNull();
  });
  return { result, asked, onSaved };
};

describe('useVersionForm', () => {
  it('changes the recipe as asked, and creates its new ingredients only when it is saved', async () => {
    const calls: unknown[] = [];
    server.use(
      http.post('/api/ingredients', async ({ request }) => {
        calls.push(await request.json());
        return HttpResponse.json({ id: 9 });
      }),
      http.patch('/api/versions/5', async ({ request }) => {
        calls.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
      http.put('/api/versions/5/lines', async ({ request }) => {
        calls.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { result, asked, onSaved } = await reviseWith({ isChanged: true, reply: 'Done.', recipe: REVISED });

    expect(asked).toMatchObject({
      request: 'Coconut milk, for 4',
      recipe: { servings: 2, lines: [{ item: { ref: { type: 'ingredient', id: 1 }, name: 'Cream' } }] },
    });
    expect(result.current.isDirty).toBe(true);
    expect(result.current.lines).toMatchObject([{ ref: null, newItem: { name: 'Coconut milk' }, quantity: '2' }]);
    expect(calls).toEqual([]);

    await act(() => result.current.save());
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(calls).toEqual([
      { name: 'Coconut milk', isStaple: false },
      { name: 'Original', status: 'active', servings: 4, makeAheadMinutes: null, instructions: '1. Stir in the coconut milk.' },
      { lines: [{ kind: 'item', ref: { type: 'ingredient', id: 9 }, quantity: 2, unit: 'dl', note: null }] },
    ]);
  });

  it('goes back to the recipe before the change', async () => {
    const { result } = await reviseWith({ isChanged: true, reply: 'Done.', recipe: REVISED });

    act(() => {
      result.current.revision.undo();
    });

    expect(result.current.lines).toMatchObject([{ ref: { id: 1 }, quantity: '1' }]);
    expect(result.current.revision).toMatchObject({ request: 'Coconut milk, for 4', canUndo: false, reply: null });
    expect(result.current.isDirty).toBe(false);
  });

  it('leaves the recipe and the request alone when nothing was changed', async () => {
    const { result } = await reviseWith({ isChanged: false, reply: 'What do you mean?', recipe: REVISED });

    expect(result.current.revision).toMatchObject({ reply: 'What do you mean?', request: 'Coconut milk, for 4', canUndo: false });
    expect(result.current.lines).toMatchObject([{ ref: { id: 1 } }]);
    expect(result.current.isDirty).toBe(false);
  });
});
