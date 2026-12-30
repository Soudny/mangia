import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { VersionRevision, type ReviseVersionQuery } from '@mangia/contracts/dishes';

type ReviseVersion = { id: number; query: ReviseVersionQuery };

/** A read, but one the cook starts on demand with a large body, so it runs as a mutation and caches nothing. */
export const useReviseVersion = () =>
  useMutation({
    mutationFn: ({ id, query }: ReviseVersion) => api.post(`/versions/${String(id)}/revision`, query, VersionRevision),
  });
