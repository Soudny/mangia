import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useRecipeSource } from './use-recipe-source';

const DRAFT = {
  name: 'Pancakes',
  description: null,
  servings: 4,
  course: 'breakfast',
  imageUrl: null,
  instructions: '1. Fry.',
  makeAheadMinutes: null,
  ingredients: [],
};

describe('useRecipeSource', () => {
  it('reads a link and hands the draft over', async () => {
    let body: unknown;
    server.use(
      http.post('/api/dishes/read-source', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(DRAFT);
      }),
    );
    const onDraft = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource(onDraft), { wrapper: Wrapper });
    expect(result.current.canRead).toBe(false);

    act(() => {
      result.current.changeUrl('https://example.com/pancakes');
    });
    expect(result.current.canRead).toBe(true);
    act(() => {
      result.current.read();
    });

    await waitFor(() => {
      expect(result.current.isFilled).toBe(true);
    });
    expect(body).toEqual({ kind: 'url', url: 'https://example.com/pancakes', language: 'en' });
    expect(onDraft.mock.calls[0]?.[0]).toEqual(DRAFT);
  });

  it('needs enough pasted text before it can read', () => {
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource(vi.fn()), { wrapper: Wrapper });

    act(() => {
      result.current.changeMode('text');
      result.current.changeText('pasta');
    });
    expect(result.current.canRead).toBe(false);

    act(() => {
      result.current.changeText('Boil the pasta, then toss it with pecorino and pepper.');
    });
    expect(result.current.canRead).toBe(true);
  });

  it('surfaces why a source had no recipe', async () => {
    server.use(
      http.post('/api/dishes/read-source', () =>
        HttpResponse.json({ code: 'recipe_not_found', message: 'No recipe', params: { reason: 'Only a title.' } }, { status: 422 }),
      ),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource(vi.fn()), { wrapper: Wrapper });

    act(() => {
      result.current.changeUrl('https://youtube.com/watch?v=x');
    });
    act(() => {
      result.current.read();
    });

    await waitFor(() => {
      expect(result.current.error).toBeInstanceOf(ApiError);
    });
    expect(result.current.error).toMatchObject({ code: 'recipe_not_found', params: { reason: 'Only a title.' } });
  });
});
