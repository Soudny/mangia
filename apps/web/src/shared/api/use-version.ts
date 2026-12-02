import { useQuery } from '@tanstack/react-query';
import { VersionDetails } from '@mangia/contracts/dishes';
import { api } from './api-client';
import { versionKeys } from './query-keys';

export const useVersion = (id: number | null) =>
  useQuery({
    queryKey: versionKeys.detail(id ?? 0),
    queryFn: () => api.get(`/versions/${String(id)}`, VersionDetails),
    enabled: id !== null,
  });
