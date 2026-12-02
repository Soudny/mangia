import { ApiError } from '@/shared/api/api-client';
import type { MessageKey } from '@/shared/i18n/translate';

export const guestOrderErrorKey = (error: unknown): MessageKey =>
  error instanceof ApiError && error.code === 'too_many_orders' ? 'guest.tooMany' : 'guest.failed';
