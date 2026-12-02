import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { useGuestOrderForm } from './use-guest-order-form';

const SLUG = 'abcdefghjk';

describe('useGuestOrderForm', () => {
  it('asks for a name before sending', async () => {
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGuestOrderForm({ slug: SLUG, dishIds: [1], onSent: vi.fn() }), { wrapper: Wrapper });

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.errorKey).toBe('guest.nameRequired');
  });

  it('explains when the guest ordered too often', async () => {
    server.use(
      http.post(`/api/public/menus/${SLUG}/orders`, () =>
        HttpResponse.json({ code: 'too_many_orders', message: 'Too many orders' }, { status: 429 }),
      ),
    );
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGuestOrderForm({ slug: SLUG, dishIds: [1], onSent: vi.fn() }), { wrapper: Wrapper });
    act(() => {
      void result.current.register('guestName').onChange({ target: { name: 'guestName', value: 'Ana' } });
    });

    await act(async () => {
      await result.current.submit();
    });

    await waitFor(() => {
      expect(result.current.errorKey).toBe('guest.tooMany');
    });
  });

  it('remembers the name and reports the order as sent', async () => {
    server.use(http.post(`/api/public/menus/${SLUG}/orders`, () => new HttpResponse(null, { status: 204 })));
    const onSent = vi.fn();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGuestOrderForm({ slug: SLUG, dishIds: [1], onSent }), { wrapper: Wrapper });
    act(() => {
      void result.current.register('guestName').onChange({ target: { name: 'guestName', value: ' Ana ' } });
    });

    await act(async () => {
      await result.current.submit();
    });

    await waitFor(() => {
      expect(onSent).toHaveBeenCalledWith('Ana');
    });
    expect(localStorage.getItem('mangia.guestName')).toBe('Ana');
  });
});
