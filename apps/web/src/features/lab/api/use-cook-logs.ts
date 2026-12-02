import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { api, toQueryString } from '@/shared/api/api-client';
import { labKeys } from '@/shared/api/query-keys';
import { CookLogDetails } from '@mangia/contracts/lab';

export const useCookLogs = (limit: number) =>
  useQuery({
    queryKey: labKeys.cookLogs(limit),
    queryFn: () => api.get(`/lab/cook-logs${toQueryString({ limit })}`, z.array(CookLogDetails)),
  });
