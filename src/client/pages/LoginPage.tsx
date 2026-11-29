import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { signInSchema, signUpSchema, type AuthConfig } from '../../shared/auth';
import { useT, type MessageKey } from '../i18n/i18n';
import { api } from '../lib/api';
import { authClient } from '../lib/auth-client';
import { validate } from '../lib/forms';
import { Alert, Field } from '../ui/Field';
import { AuthCard } from './AuthCard';

const fieldMessage: Record<string, MessageKey> = {
  too_small: 'auth.passwordTooShort',
  invalid_format: 'auth.invalidEmail',
  invalid_type: 'auth.required',
};

export function LoginPage() {
  const t = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const session = authClient.useSession();
  const [mode, setMode] = useState<'signIn' | 'signUp'>(params.get('mode') === 'signup' ? 'signUp' : 'signIn');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const config = useQuery({ queryKey: ['auth-config'], queryFn: () => api.get<AuthConfig>('/auth-config') });
  const next = params.get('next') ?? '/';

  if (session.data) return <Navigate to={next} replace />;

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));
  const err = (k: string) => (errors[k] ? t(fieldMessage[errors[k]] ?? 'auth.required') : null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const result =
      mode === 'signIn'
        ? validate(signInSchema, values)
        : validate(signUpSchema, values);
    if (result.errors) return setErrors(result.errors);
    setErrors({});
    setBusy(true);
    const res =
      mode === 'signIn'
        ? await authClient.signIn.email(signInSchema.parse(values))
        : await authClient.signUp.email(signUpSchema.parse(values));
    setBusy(false);
    if (res.error) {
      const code = (res.error as { code?: string }).code ?? '';
      setFormError(
        res.error.status === 401
          ? t('auth.invalidCredentials')
          : code.startsWith('USER_ALREADY_EXISTS')
            ? t('serverErrors.userExists')
            : code === 'PASSWORD_TOO_SHORT'
              ? t('auth.passwordTooShort')
              : t('common.somethingWrong'),
      );
      return;
    }
    navigate(next, { replace: true });
  }

  return (
    <AuthCard title={t(mode === 'signIn' ? 'auth.signInTitle' : 'auth.signUpTitle')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {formError && <Alert>{formError}</Alert>}
        {mode === 'signUp' && (
          <Field label={t('auth.name')} htmlFor="name" error={err('name')}>
            <input id="name" className="input" autoComplete="name" value={values.name} onChange={set('name')} />
          </Field>
        )}
        <Field label={t('auth.email')} htmlFor="email" error={err('email')}>
          <input id="email" type="email" className="input" autoComplete="email" value={values.email} onChange={set('email')} />
        </Field>
        <Field label={t('auth.password')} htmlFor="password" error={err('password')}>
          <input
            id="password"
            type="password"
            className="input"
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            value={values.password}
            onChange={set('password')}
          />
        </Field>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {t(mode === 'signIn' ? 'auth.signIn' : 'auth.signUp')}
        </button>
      </form>

      {config.data?.googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-soft">
            <span className="h-px flex-1 bg-line" />
            {t('auth.or')}
            <span className="h-px flex-1 bg-line" />
          </div>
          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() => authClient.signIn.social({ provider: 'google', callbackURL: next })}
          >
            <GoogleMark /> {t('auth.google')}
          </button>
        </>
      )}

      <div className="mt-6 space-y-2 text-center text-sm text-ink-soft">
        {mode === 'signIn' ? (
          <>
            <p>
              <Link to="/forgot-password" className="text-accent hover:underline">
                {t('auth.forgot')}
              </Link>
            </p>
            <p>
              {t('auth.noAccount')}{' '}
              <button type="button" className="text-accent hover:underline" onClick={() => setMode('signUp')}>
                {t('auth.signUp')}
              </button>
            </p>
          </>
        ) : (
          <p>
            {t('auth.haveAccount')}{' '}
            <button type="button" className="text-accent hover:underline" onClick={() => setMode('signIn')}>
              {t('auth.signIn')}
            </button>
          </p>
        )}
      </div>
    </AuthCard>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}
