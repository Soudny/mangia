import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

type Props = { isGoogleEnabled: boolean };

/** Under the sign-in form: a way back into an account, and where new accounts come from. */
export function LoginLinks({ isGoogleEnabled }: Props) {
  const t = useT();
  return (
    <div className="mt-6 space-y-2 text-center text-sm text-muted">
      <p>
        <Link to="/forgot-password" className="text-basil hover:underline">
          {t('auth.forgot')}
        </Link>
      </p>
      {isGoogleEnabled ? <p>{t('auth.newWithGoogle')}</p> : null}
    </div>
  );
}
