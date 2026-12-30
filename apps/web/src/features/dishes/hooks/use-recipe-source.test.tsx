import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useRecipeSource } from './use-recipe-source';

const noDeletions = http.get('/api/dishes/source-deletions', () => HttpResponse.json([]));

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
    let checked: string | null = null;
    server.use(
      http.get('/api/dishes/source-deletions', ({ request }) => {
        checked = new URL(request.url).searchParams.get('url');
        return HttpResponse.json([]);
      }),
      http.post('/api/dishes/read-source', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(DRAFT);
      }),
    );
    const onDraft = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('url', onDraft), { wrapper: Wrapper });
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
    expect(checked).toBe('https://example.com/pancakes');
    expect(body).toEqual({ kind: 'url', url: 'https://example.com/pancakes', language: 'en' });
    expect(onDraft).toHaveBeenCalledWith(DRAFT, 'https://example.com/pancakes');
  });

  it('writes the recipe in the app’s language unless the cook picks the other, with their adjustments', async () => {
    let body: unknown;
    server.use(
      http.post('/api/dishes/read-source', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(DRAFT);
      }),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('text', vi.fn()), { wrapper: Wrapper });
    expect(result.current.language).toBe('en');

    act(() => {
      result.current.changeText('Pancakes: flour, milk and eggs; fry them.');
      result.current.changeLanguage('hr');
      result.current.changeAdjustments(' Half the sugar ');
    });
    act(() => {
      result.current.read();
    });

    await waitFor(() => {
      expect(body).toEqual({
        kind: 'text',
        text: 'Pancakes: flour, milk and eggs; fry them.',
        language: 'hr',
        adjustments: 'Half the sugar',
      });
    });
  });

  it('reminds the cook of a dish they deleted from the link, and reads it only when they insist', async () => {
    const deleted = [{ name: 'Pancakes', kind: 'dish', reason: 'Too sweet', deletedAt: '2026-11-02T10:00:00.000Z' }];
    let reads = 0;
    server.use(
      http.get('/api/dishes/source-deletions', () => HttpResponse.json(deleted)),
      http.post('/api/dishes/read-source', () => {
        reads += 1;
        return HttpResponse.json(DRAFT);
      }),
    );
    const onDraft = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('url', onDraft), { wrapper: Wrapper });

    act(() => {
      result.current.changeUrl('https://example.com/pancakes');
    });
    act(() => {
      result.current.read();
    });

    await waitFor(() => {
      expect(result.current.deletedBefore).toEqual(deleted);
    });
    expect(result.current.canRead).toBe(false);
    expect(reads).toBe(0);

    act(() => {
      result.current.readAnyway();
    });

    await waitFor(() => {
      expect(result.current.isFilled).toBe(true);
    });
    expect(reads).toBe(1);
    expect(onDraft).toHaveBeenCalledWith(DRAFT, 'https://example.com/pancakes');
  });

  it('reads pasted text without asking about deleted dishes', async () => {
    let checks = 0;
    server.use(
      http.get('/api/dishes/source-deletions', () => {
        checks += 1;
        return HttpResponse.json([]);
      }),
      http.post('/api/dishes/read-source', () => HttpResponse.json(DRAFT)),
    );
    const onDraft = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('text', onDraft), { wrapper: Wrapper });

    act(() => {
      result.current.changeText('Boil the pasta, then toss it with pecorino and pepper.');
    });
    act(() => {
      result.current.read();
    });

    await waitFor(() => {
      expect(result.current.isFilled).toBe(true);
    });
    expect(checks).toBe(0);
    expect(onDraft).toHaveBeenCalledWith(DRAFT, null);
  });

  it('needs enough pasted text before it can read', () => {
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('text', vi.fn()), { wrapper: Wrapper });

    act(() => {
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
      noDeletions,
      http.post('/api/dishes/read-source', () =>
        HttpResponse.json({ code: 'recipe_not_found', message: 'No recipe', params: { reason: 'Only a title.' } }, { status: 422 }),
      ),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useRecipeSource('url', vi.fn()), { wrapper: Wrapper });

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
