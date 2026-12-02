import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { Field } from '@/shared/ui/field';
import type { LoginField, LoginValues } from '../hooks/use-login-form';
import { AuthErrorAlert } from './auth-error-alert';

type Props = {
  isSignIn: boolean;
  register: UseFormRegister<LoginValues>;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  fieldError: (field: LoginField) => string | null;
  error: unknown;
  isPending: boolean;
};

export function LoginForm({ isSignIn, register, onSubmit, fieldError, error, isPending }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <AuthErrorAlert error={error} />
      {isSignIn ? null : (
        <Field label={t('auth.name')} htmlFor="name" error={fieldError('name')}>
          <input id="name" className="input" autoComplete="name" {...register('name')} />
        </Field>
      )}
      <Field label={t('auth.email')} htmlFor="email" error={fieldError('email')}>
        <input id="email" type="email" className="input" autoComplete="email" {...register('email')} />
      </Field>
      <Field label={t('auth.password')} htmlFor="password" error={fieldError('password')}>
        <input
          id="password"
          type="password"
          className="input"
          autoComplete={isSignIn ? 'current-password' : 'new-password'}
          {...register('password')}
        />
      </Field>
      <button type="submit" className="btn-primary w-full" disabled={isPending}>
        {t(isSignIn ? 'auth.signIn' : 'auth.signUp')}
      </button>
    </form>
  );
}
