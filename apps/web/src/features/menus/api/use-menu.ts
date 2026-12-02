import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { menuKeys } from '@/shared/api/query-keys';
import { MenuDetails } from '@mangia/contracts/menus';

export const useMenu = (id: number) =>
  useQuery({ queryKey: menuKeys.detail(id), queryFn: () => api.get(`/menus/${String(id)}`, MenuDetails) });
