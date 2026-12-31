import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { KeyboardEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useRefPicker } from './use-ref-picker';

const ingredient = (id: number, name: string) => ({
  id,
  name,
  nameHr: null,
  nameEn: null,
  isStaple: false,
  category: null,
  products: [],
  usageCount: 0,
});

const component = (id: number, name: string) => ({
  id,
  name,
  description: null,
  kind: 'component',
  course: null,
  mainVersionId: null,
  mainVersionName: null,
  versionCount: 1,
  storeBought: null,
  canFreeze: false,
  imageId: null,
  leadMinutes: 0,
  sourceUrl: null,
});

const key = (name: string) => ({ key: name, preventDefault: vi.fn() }) as unknown as KeyboardEvent<HTMLInputElement>;

const setup = () => {
  server.use(
    http.get('/api/ingredients', () => HttpResponse.json([ingredient(1, 'Basil'), ingredient(2, 'Garlic')])),
    http.get('/api/dishes', () => HttpResponse.json([component(20, 'Pesto')])),
  );
  const onChange = vi.fn();
  const { Wrapper } = createWrapper();
  const wrapperRef = { current: null };
  const { result } = renderHook(() => useRefPicker({ wrapperRef, value: null, onChange }), { wrapper: Wrapper });
  return { result, onChange };
};

describe('useRefPicker', () => {
  it('picks the highlighted option with the keyboard', async () => {
    const { result, onChange } = setup();
    await waitFor(() => {
      expect(result.current.options).toHaveLength(3);
    });

    act(() => {
      result.current.open();
    });
    act(() => {
      result.current.onKeyDown(key('ArrowDown'));
    });
    act(() => {
      result.current.onKeyDown(key('Enter'));
    });

    expect(onChange).toHaveBeenCalledWith({ type: 'ingredient', id: 2, name: 'Garlic' });
    expect(result.current.isOpen).toBe(false);
  });

  it('creates a new ingredient from the typed name', async () => {
    server.use(http.post('/api/ingredients', () => HttpResponse.json({ id: 9 }, { status: 201 })));
    const { result, onChange } = setup();
    await waitFor(() => {
      expect(result.current.options).toHaveLength(3);
    });

    act(() => {
      result.current.type(' Thyme ');
    });
    expect(result.current.options).toEqual([]);
    expect(result.current.canCreate).toBe(true);
    act(() => {
      result.current.choose(0);
    });

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith({ type: 'ingredient', id: 9, name: 'Thyme' });
    });
    expect(result.current.isOpen).toBe(false);
    expect(result.current.text).toBe('');
  });
});
