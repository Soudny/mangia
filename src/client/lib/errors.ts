import { ApiError } from './api';

/** The server's readable message for an API error, or a generic fallback. */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError && err.status < 500 && err.message) return err.message;
  return fallback;
}
