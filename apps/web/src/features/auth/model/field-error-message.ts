import type { MessageKey } from '@/shared/i18n/translate';

const MESSAGES: Partial<Record<string, MessageKey>> = {
  too_small: 'auth.passwordTooShort',
  invalid_format: 'auth.invalidEmail',
  invalid_type: 'auth.required',
};

export function fieldErrorMessage(issueCode: string | undefined): MessageKey | null {
  if (issueCode === undefined) return null;
  return MESSAGES[issueCode] ?? 'auth.required';
}
