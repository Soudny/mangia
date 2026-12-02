import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { Field } from '@/shared/ui/field';
import type { ForgotPasswordValues } from '../hooks/use-forgot-password-form';

type Props = {
  register: UseFormRegister<ForgotPasswordValues>;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  emailError: string | null;
  isPending: boolean;
};

export function ForgotPasswordForm({ register, onSubmit, emailError, isPending }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <p className="text-sm text-muted">{t('auth.forgotHelp')}</p>
      <Field label={t('auth.email')} htmlFor="email" error={emailError}>
        <input id="email" type="email" className="input" autoComplete="email" {...register('email')} />
      </Field>
      <button type="submit" className="btn-primary w-full" disabled={isPending}>
        {t('auth.sendLink')}
      </button>
    </form>
  );
}
