import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { authClient } from '@/shared/auth/auth-client';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { useLoginForm, type LoginField, type LoginMode } from './use-login-form';

const navigate = vi.fn();

vi.mock('react-router', () => ({ useNavigate: () => navigate }));
vi.mock('@/shared/auth/auth-client', () => ({ authClient: { signIn: { email: vi.fn() }, signUp: { email: vi.fn() } } }));

const signUpEmail = vi.mocked(authClient.signUp.email);

const renderLoginForm = (initialMode: LoginMode) => {
  const { Wrapper } = createWrapper();
  return renderHook(() => useLoginForm('/menus', initialMode), { wrapper: Wrapper });
};

const fill = (form: ReturnType<typeof useLoginForm>, values: Record<LoginField, string>) => {
  for (const [field, value] of Object.entries(values)) {
    const { onChange, name } = form.register(field as LoginField);
    void onChange({ target: { name, value }, type: 'change' });
  }
};

describe('useLoginForm', () => {
  it('shows a message for each invalid field', async () => {
    const { result } = renderLoginForm('signUp');

    await act(async () => {
      fill(result.current, { name: 'Cook', email: 'not-an-email', password: 'short' });
      await result.current.submit();
    });

    expect(result.current.fieldError('email')).toBe('Enter a valid email address.');
    expect(result.current.fieldError('password')).toBe('Use at least 8 characters.');
    expect(result.current.fieldError('name')).toBeNull();
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it('signs up with the cleaned-up values and goes to the next page', async () => {
    signUpEmail.mockResolvedValue({ data: {}, error: null });
    const { result } = renderLoginForm('signUp');

    await act(async () => {
      fill(result.current, { name: ' Cook ', email: ' Cook@Example.com', password: 'long enough' });
      await result.current.submit();
    });

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/menus', { replace: true });
    });
    expect(signUpEmail).toHaveBeenCalledWith({ name: 'Cook', email: 'cook@example.com', password: 'long enough' });
  });

  it('switches between signing in and signing up', () => {
    const { result } = renderLoginForm('signIn');
    expect(result.current.isSignIn).toBe(true);

    act(() => {
      result.current.setMode('signUp');
    });

    expect(result.current.isSignIn).toBe(false);
  });
});
