import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/shared/auth/auth-client';

export const useSignInWithGoogle = () =>
  useMutation({
    mutationFn: async (callbackURL: string) => {
      await authClient.signIn.social({ provider: 'google', callbackURL });
    },
  });
