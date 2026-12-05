import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { api, toQueryString } from '@/shared/api/api-client';
import { DeletedDish } from '@mangia/contracts/dishes';

/** The dishes read from a link that the cook deleted: asked on demand, just before reading the link, so never cached. */
export const useSourceDeletions = () =>
  useMutation({
    mutationFn: (url: string) => api.get(`/dishes/source-deletions${toQueryString({ url })}`, z.array(DeletedDish)),
  });
