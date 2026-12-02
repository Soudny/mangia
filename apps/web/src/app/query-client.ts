import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/api-client';

const MAX_RETRIES = 2;
const SERVER_ERROR = 500;

const isClientError = (error: Error) => error instanceof ApiError && error.status < SERVER_ERROR;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_RETRIES,
      refetchOnWindowFocus: false,
    },
  },
});
