import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authClient } from '@/shared/auth/auth-client';
import { resetTheme } from '@/shared/theme/theme-store';

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await authClient.signOut();
    queryClient.clear();
    resetTheme();
    await navigate('/login', { replace: true });
  };
}
