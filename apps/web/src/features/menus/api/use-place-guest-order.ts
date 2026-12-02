import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import type { PlaceGuestOrderCommand } from '@mangia/contracts/menus';

export const usePlaceGuestOrder = (slug: string) =>
  useMutation({
    mutationFn: (order: PlaceGuestOrderCommand) => api.command('POST', `/public/menus/${encodeURIComponent(slug)}/orders`, order),
  });
