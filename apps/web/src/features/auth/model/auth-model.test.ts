import { describe, expect, it } from 'vitest';
import { AuthFailure } from './auth-failure';
import { authFailureMessage } from './auth-failure-message';
import { fieldErrorMessage } from './field-error-message';

describe('authFailureMessage', () => {
  it('reports wrong credentials on a 401', () => {
    expect(authFailureMessage(new AuthFailure(401, 'INVALID_EMAIL_OR_PASSWORD', 'x'))).toBe('auth.invalidCredentials');
  });

  it('reports an email that already has an account', () => {
    expect(authFailureMessage(new AuthFailure(422, 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', 'x'))).toBe('serverErrors.userExists');
  });

  it('reports a password that is too short', () => {
    expect(authFailureMessage(new AuthFailure(400, 'PASSWORD_TOO_SHORT', 'x'))).toBe('auth.passwordTooShort');
  });

  it('falls back to a generic message', () => {
    expect(authFailureMessage(new AuthFailure(500, '', 'x'))).toBe('common.somethingWrong');
    expect(authFailureMessage(new Error('boom'))).toBe('common.somethingWrong');
  });
});

describe('fieldErrorMessage', () => {
  it('maps validation issue codes to messages', () => {
    expect(fieldErrorMessage('too_small')).toBe('auth.passwordTooShort');
    expect(fieldErrorMessage('invalid_format')).toBe('auth.invalidEmail');
    expect(fieldErrorMessage('invalid_type')).toBe('auth.required');
  });

  it('treats any other issue as required and no issue as no message', () => {
    expect(fieldErrorMessage('too_big')).toBe('auth.required');
    expect(fieldErrorMessage(undefined)).toBeNull();
  });
});
