import { useQuery } from '@tanstack/react-query';
import { PreferredChainsDetails } from '@mangia/contracts/prices';
import { api } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

export const usePreferredChains = () =>
  useQuery({ queryKey: priceKeys.chains(), queryFn: () => api.get('/stores/chains', PreferredChainsDetails) });
