import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { SignInCommand } from '@mangia/contracts/auth';
import { useSignIn } from '../api/use-sign-in';
import { fieldErrorMessage } from '../model/field-error-message';

export type LoginValues = SignInCommand;
export type LoginField = keyof LoginValues;

const EMPTY: LoginValues = { email: '', password: '' };
const resolver = zodResolver(SignInCommand);

/** Signing in with an email and password; new accounts come only from Google. */
export function useLoginForm(next: string) {
  const t = useT();
  const navigate = useNavigate();
  const signIn = useSignIn();
  const form = useForm<LoginValues>({ resolver, defaultValues: EMPTY, reValidateMode: 'onSubmit' });

  const submit = form.handleSubmit((values) => {
    signIn.mutate(values, { onSuccess: () => void navigate(next, { replace: true }) });
  });

  const { errors } = form.formState;
  const fieldError = (field: LoginField) => {
    const key = fieldErrorMessage(errors[field]?.type);
    return key ? t(key) : null;
  };

  return { register: form.register, submit, fieldError, error: signIn.error, isPending: signIn.isPending };
}
