import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { authClient } from '@/shared/auth/auth-client';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { AuthFailure } from '../model/auth-failure';
import { useSignIn } from './use-sign-in';

vi.mock('@/shared/auth/auth-client', () => ({ authClient: { signIn: { email: vi.fn() } } }));

const signInEmail = vi.mocked(authClient.signIn.email);

describe('useSignIn', () => {
  it('signs in with email and password', async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useSignIn(), { wrapper: Wrapper });

    result.current.mutate({ email: 'cook@example.com', password: 'secret' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(signInEmail).toHaveBeenCalledWith({ email: 'cook@example.com', password: 'secret' });
  });

  it('turns a Better Auth error into an AuthFailure', async () => {
    signInEmail.mockResolvedValue({
      data: null,
      error: { status: 401, statusText: 'Unauthorized', code: 'INVALID_EMAIL_OR_PASSWORD' },
    });
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useSignIn(), { wrapper: Wrapper });

    result.current.mutate({ email: 'cook@example.com', password: 'wrong' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error).toBeInstanceOf(AuthFailure);
    expect(result.current.error).toMatchObject({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' });
  });
});
