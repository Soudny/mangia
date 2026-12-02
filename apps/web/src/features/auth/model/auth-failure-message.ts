import type { MessageKey } from '@/shared/i18n/translate';
import { AuthFailure } from './auth-failure';

const UNAUTHORIZED = 401;

export function authFailureMessage(error: unknown): MessageKey {
  if (!(error instanceof AuthFailure)) return 'common.somethingWrong';
  if (error.status === UNAUTHORIZED) return 'auth.invalidCredentials';
  if (error.code.startsWith('USER_ALREADY_EXISTS')) return 'serverErrors.userExists';
  if (error.code === 'PASSWORD_TOO_SHORT') return 'auth.passwordTooShort';
  return 'common.somethingWrong';
}
