import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useGuestOrderFlow } from './use-guest-order-flow';

describe('useGuestOrderFlow', () => {
  it('toggles picks and closes the review when the last dish is removed', () => {
    const { result } = renderHook(() => useGuestOrderFlow());

    act(() => {
      result.current.toggle(1);
    });
    act(() => {
      result.current.toggle(2);
    });
    act(() => {
      result.current.toggle(1);
    });
    act(() => {
      result.current.startReview();
    });
    expect(result.current.picked).toEqual([2]);
    expect(result.current.isReviewing).toBe(true);

    act(() => {
      result.current.remove(2);
    });
    expect(result.current.picked).toEqual([]);
    expect(result.current.isReviewing).toBe(false);
  });

  it('thanks the guest and starts over on request', () => {
    const { result } = renderHook(() => useGuestOrderFlow());
    act(() => {
      result.current.toggle(1);
    });
    act(() => {
      result.current.finish('Ana');
    });
    expect(result.current.thankedName).toBe('Ana');

    act(() => {
      result.current.orderAgain();
    });
    expect(result.current.thankedName).toBeNull();
    expect(result.current.picked).toEqual([]);
  });
});
