import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { Field } from '@/shared/ui/field';
import type { ResetPasswordValues } from '../hooks/use-reset-password-form';

type Props = {
  register: UseFormRegister<ResetPasswordValues>;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  passwordError: string | null;
  isPending: boolean;
};

export function ResetPasswordForm({ register, onSubmit, passwordError, isPending }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label={t('auth.newPassword')} htmlFor="password" error={passwordError}>
        <input id="password" type="password" className="input" autoComplete="new-password" {...register('password')} />
      </Field>
      <button type="submit" className="btn-primary w-full" disabled={isPending}>
        {t('common.save')}
      </button>
    </form>
  );
}
