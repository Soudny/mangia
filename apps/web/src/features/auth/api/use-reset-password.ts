import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/shared/auth/auth-client';
import type { ResetPasswordCommand } from '@mangia/contracts/auth';
import { throwOnAuthError } from './throw-on-auth-error';

type ResetPassword = ResetPasswordCommand & { token: string };

export const useResetPassword = () =>
  useMutation({
    mutationFn: ({ token, password }: ResetPassword) => throwOnAuthError(authClient.resetPassword({ newPassword: password, token })),
  });
