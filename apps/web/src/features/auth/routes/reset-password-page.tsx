import { useSearchParams } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { AuthCard } from '../components/auth-card';
import { BackToSignIn } from '../components/back-to-sign-in';
import { ResetPasswordForm } from '../components/reset-password-form';
import { useResetPasswordForm } from '../hooks/use-reset-password-form';

export function ResetPasswordPage() {
  const t = useT();
  const [params] = useSearchParams();
  const reset = useResetPasswordForm(params.get('token'), Boolean(params.get('error')));
  return (
    <AuthCard title={t('auth.resetTitle')}>
      {reset.status === 'done' ? <Alert kind="success">{t('auth.resetDone')}</Alert> : null}
      {reset.status === 'invalid' ? <Alert>{t('auth.resetInvalid')}</Alert> : null}
      {reset.status === 'form' ? (
        <ResetPasswordForm
          register={reset.register}
          onSubmit={(event) => {
            void reset.submit(event);
          }}
          passwordError={reset.passwordError}
          isPending={reset.isPending}
        />
      ) : null}
      <BackToSignIn />
    </AuthCard>
  );
}
