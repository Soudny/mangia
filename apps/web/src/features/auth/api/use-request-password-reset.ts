import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/shared/auth/auth-client';
import type { RequestPasswordResetCommand } from '@mangia/contracts/auth';

export const useRequestPasswordReset = () =>
  useMutation({
    mutationFn: async ({ email }: RequestPasswordResetCommand) => {
      await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' });
    },
  });
