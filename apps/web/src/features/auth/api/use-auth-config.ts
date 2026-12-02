import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { authKeys } from '@/shared/api/query-keys';
import { AuthConfig } from '@mangia/contracts/auth';

export const useAuthConfig = () =>
  useQuery({
    queryKey: authKeys.config(),
    queryFn: () => api.get('/auth-config', AuthConfig),
  });
