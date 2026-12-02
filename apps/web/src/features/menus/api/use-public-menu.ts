import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { menuKeys } from '@/shared/api/query-keys';
import { PublicMenu } from '@mangia/contracts/menus';

export const usePublicMenu = (slug: string) =>
  useQuery({
    queryKey: menuKeys.public(slug),
    queryFn: () => api.get(`/public/menus/${encodeURIComponent(slug)}`, PublicMenu),
    retry: false,
  });
