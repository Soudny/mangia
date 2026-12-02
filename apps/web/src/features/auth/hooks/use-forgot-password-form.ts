import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { RequestPasswordResetCommand } from '@mangia/contracts/auth';
import { useRequestPasswordReset } from '../api/use-request-password-reset';

export type ForgotPasswordValues = RequestPasswordResetCommand;

export function useForgotPasswordForm() {
  const t = useT();
  const requestPasswordReset = useRequestPasswordReset();
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(RequestPasswordResetCommand),
    defaultValues: { email: '' },
    reValidateMode: 'onSubmit',
  });

  const submit = form.handleSubmit((command) => {
    requestPasswordReset.mutate(command);
  });

  return {
    register: form.register,
    submit,
    emailError: form.formState.errors.email ? t('auth.invalidEmail') : null,
    isPending: requestPasswordReset.isPending,
    isSent: requestPasswordReset.isSuccess,
  };
}
