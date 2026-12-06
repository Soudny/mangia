import { Navigate, useSearchParams } from 'react-router';
import { authClient } from '@/shared/auth/auth-client';
import { useT } from '@/shared/i18n/use-i18n';
import { useAuthConfig } from '../api/use-auth-config';
import { useSignInWithGoogle } from '../api/use-sign-in-with-google';
import { AuthCard } from '../components/auth-card';
import { GoogleSignIn } from '../components/google-sign-in';
import { LoginForm } from '../components/login-form';
import { LoginLinks } from '../components/login-links';
import { useLoginForm } from '../hooks/use-login-form';

export function LoginPage() {
  const t = useT();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/';
  const session = authClient.useSession();
  const config = useAuthConfig();
  const signInWithGoogle = useSignInWithGoogle();
  const login = useLoginForm(next);
  const isGoogleEnabled = config.data?.isGoogleEnabled ?? false;

  if (session.data) return <Navigate to={next} replace />;

  return (
    <AuthCard title={t('auth.signInTitle')}>
      <LoginForm
        register={login.register}
        onSubmit={(event) => {
          void login.submit(event);
        }}
        fieldError={login.fieldError}
        error={login.error}
        isPending={login.isPending}
      />
      {isGoogleEnabled ? (
        <GoogleSignIn
          onSignIn={() => {
            signInWithGoogle.mutate(next);
          }}
        />
      ) : null}
      <LoginLinks isGoogleEnabled={isGoogleEnabled} />
    </AuthCard>
  );
}
