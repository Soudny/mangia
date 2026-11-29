import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { forgotPasswordSchema } from '../../shared/auth';
import { useT } from '../i18n/i18n';
import { authClient } from '../lib/auth-client';
import { validate } from '../lib/forms';
import { Alert, Field } from '../ui/Field';
import { AuthCard } from './AuthCard';

export function ForgotPasswordPage() {
  const t = useT();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(forgotPasswordSchema, { email });
    if (result.errors) return setError(t('auth.invalidEmail'));
    setError(null);
    setBusy(true);
    await authClient.requestPasswordReset({ email: result.data.email, redirectTo: '/reset-password' });
    setBusy(false);
    setSent(true);
  }

  return (
    <AuthCard title={t('auth.forgotTitle')}>
      {sent ? (
        <Alert kind="success">{t('auth.linkSent')}</Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <p className="text-sm text-ink-soft">{t('auth.forgotHelp')}</p>
          <Field label={t('auth.email')} htmlFor="email" error={error}>
            <input id="email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {t('auth.sendLink')}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-accent hover:underline">
          {t('auth.backToSignIn')}
        </Link>
      </p>
    </AuthCard>
  );
}
