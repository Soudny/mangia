import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { resetPasswordSchema } from '../../shared/auth';
import { useT } from '../i18n/i18n';
import { authClient } from '../lib/auth-client';
import { validate } from '../lib/forms';
import { Alert, Field } from '../ui/Field';
import { AuthCard } from './AuthCard';

export function ResetPasswordPage() {
  const t = useT();
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<'form' | 'done' | 'invalid'>(token && !params.get('error') ? 'form' : 'invalid');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(resetPasswordSchema, { password });
    if (result.errors) return setError(t('auth.passwordTooShort'));
    setError(null);
    setBusy(true);
    const res = await authClient.resetPassword({ newPassword: result.data.password, token: token! });
    setBusy(false);
    setState(res.error ? 'invalid' : 'done');
  }

  return (
    <AuthCard title={t('auth.resetTitle')}>
      {state === 'done' && <Alert kind="success">{t('auth.resetDone')}</Alert>}
      {state === 'invalid' && <Alert>{t('auth.resetInvalid')}</Alert>}
      {state === 'form' && (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={t('auth.newPassword')} htmlFor="password" error={error}>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {t('common.save')}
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
