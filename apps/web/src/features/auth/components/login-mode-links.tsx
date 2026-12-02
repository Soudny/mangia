import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { LoginMode } from '../hooks/use-login-form';

type Props = { isSignIn: boolean; onSwitch: (mode: LoginMode) => void };

export function LoginModeLinks({ isSignIn, onSwitch }: Props) {
  const t = useT();
  return (
    <div className="mt-6 space-y-2 text-center text-sm text-muted">
      {isSignIn ? (
        <>
          <p>
            <Link to="/forgot-password" className="text-basil hover:underline">
              {t('auth.forgot')}
            </Link>
          </p>
          <p>
            {t('auth.noAccount')}{' '}
            <button
              type="button"
              className="text-basil hover:underline"
              onClick={() => {
                onSwitch('signUp');
              }}
            >
              {t('auth.signUp')}
            </button>
          </p>
        </>
      ) : (
        <p>
          {t('auth.haveAccount')}{' '}
          <button
            type="button"
            className="text-basil hover:underline"
            onClick={() => {
              onSwitch('signIn');
            }}
          >
            {t('auth.signIn')}
          </button>
        </p>
      )}
    </div>
  );
}
