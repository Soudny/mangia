import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { RecipeDraft, type ReadRecipeSourceQuery } from '@mangia/contracts/dishes';

/** A read, but one the cook starts on demand with a large body, so it runs as a mutation and caches nothing. */
export const useReadRecipeSource = () =>
  useMutation({
    mutationFn: (source: ReadRecipeSourceQuery) => api.post('/dishes/read-source', source, RecipeDraft),
  });
