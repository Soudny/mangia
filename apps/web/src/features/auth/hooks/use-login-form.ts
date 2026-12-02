import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useT } from '@/shared/i18n/use-i18n';
import { SignInCommand, SignUpCommand } from '@mangia/contracts/auth';
import { useSignIn } from '../api/use-sign-in';
import { useSignUp } from '../api/use-sign-up';
import { fieldErrorMessage } from '../model/field-error-message';

export type LoginMode = 'signIn' | 'signUp';
export type LoginValues = SignUpCommand;
export type LoginField = keyof LoginValues;

const EMPTY: LoginValues = { name: '', email: '', password: '' };
const signInResolver = zodResolver(SignInCommand.extend({ name: z.string() }));
const signUpResolver = zodResolver(SignUpCommand);

export function useLoginForm(next: string, initialMode: LoginMode) {
  const t = useT();
  const navigate = useNavigate();
  const signIn = useSignIn();
  const signUp = useSignUp();
  const [mode, setMode] = useState(initialMode);
  const isSignIn = mode === 'signIn';
  const form = useForm<LoginValues>({
    resolver: isSignIn ? signInResolver : signUpResolver,
    defaultValues: EMPTY,
    reValidateMode: 'onSubmit',
  });
  const goNext = () => void navigate(next, { replace: true });

  const submit = form.handleSubmit(({ name, email, password }) => {
    if (isSignIn) signIn.mutate({ email, password }, { onSuccess: goNext });
    else signUp.mutate({ name, email, password }, { onSuccess: goNext });
  });

  const { errors } = form.formState;
  const fieldError = (field: LoginField) => {
    const key = fieldErrorMessage(errors[field]?.type);
    return key ? t(key) : null;
  };

  const mutation = isSignIn ? signIn : signUp;
  return { isSignIn, setMode, register: form.register, submit, fieldError, error: mutation.error, isPending: mutation.isPending };
}
