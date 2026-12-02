import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/shared/auth/auth-client';
import type { SignUpCommand } from '@mangia/contracts/auth';
import { throwOnAuthError } from './throw-on-auth-error';

export const useSignUp = () =>
  useMutation({
    mutationFn: (command: SignUpCommand) => throwOnAuthError(authClient.signUp.email(command)),
  });
