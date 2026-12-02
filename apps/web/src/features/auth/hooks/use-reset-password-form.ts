import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { ResetPasswordCommand } from '@mangia/contracts/auth';
import { useResetPassword } from '../api/use-reset-password';

export type ResetPasswordValues = ResetPasswordCommand;
export type ResetPasswordStatus = 'form' | 'done' | 'invalid';

const statusOf = (isDone: boolean, isLinkValid: boolean): ResetPasswordStatus => {
  if (isDone) return 'done';
  return isLinkValid ? 'form' : 'invalid';
};

export function useResetPasswordForm(token: string | null, hasLinkError: boolean) {
  const t = useT();
  const resetPassword = useResetPassword();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(ResetPasswordCommand),
    defaultValues: { password: '' },
    reValidateMode: 'onSubmit',
  });

  const submit = form.handleSubmit(({ password }) => {
    if (token) resetPassword.mutate({ token, password });
  });

  const isLinkValid = Boolean(token) && !hasLinkError && !resetPassword.isError;

  return {
    status: statusOf(resetPassword.isSuccess, isLinkValid),
    register: form.register,
    submit,
    passwordError: form.formState.errors.password ? t('auth.passwordTooShort') : null,
    isPending: resetPassword.isPending,
  };
}
