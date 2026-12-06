import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { authClient } from '@/shared/auth/auth-client';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { useLoginForm, type LoginField } from './use-login-form';

const navigate = vi.fn();

vi.mock('react-router', () => ({ useNavigate: () => navigate }));
vi.mock('@/shared/auth/auth-client', () => ({ authClient: { signIn: { email: vi.fn() } } }));

const signInEmail = vi.mocked(authClient.signIn.email);

const renderLoginForm = () => {
  const { Wrapper } = createWrapper();
  return renderHook(() => useLoginForm('/menus'), { wrapper: Wrapper });
};

const fill = (form: ReturnType<typeof useLoginForm>, values: Record<LoginField, string>) => {
  for (const [field, value] of Object.entries(values)) {
    const { onChange, name } = form.register(field as LoginField);
    void onChange({ target: { name, value }, type: 'change' });
  }
};

describe('useLoginForm', () => {
  it('shows a message for an invalid email and does not sign in', async () => {
    const { result } = renderLoginForm();

    await act(async () => {
      fill(result.current, { email: 'not-an-email', password: 'secret' });
      await result.current.submit();
    });

    expect(result.current.fieldError('email')).toBe('Enter a valid email address.');
    expect(result.current.fieldError('password')).toBeNull();
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it('signs in with the cleaned-up email and goes to the next page', async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    const { result } = renderLoginForm();

    await act(async () => {
      fill(result.current, { email: ' Cook@Example.com', password: 'long enough' });
      await result.current.submit();
    });

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/menus', { replace: true });
    });
    expect(signInEmail).toHaveBeenCalledWith({ email: 'cook@example.com', password: 'long enough' });
  });
});
