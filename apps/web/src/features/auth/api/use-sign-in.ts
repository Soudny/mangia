import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/shared/auth/auth-client';
import type { SignInCommand } from '@mangia/contracts/auth';
import { throwOnAuthError } from './throw-on-auth-error';

export const useSignIn = () =>
  useMutation({
    mutationFn: (command: SignInCommand) => throwOnAuthError(authClient.signIn.email(command)),
  });
