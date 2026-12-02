import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { AuthCard } from '../components/auth-card';
import { BackToSignIn } from '../components/back-to-sign-in';
import { ForgotPasswordForm } from '../components/forgot-password-form';
import { useForgotPasswordForm } from '../hooks/use-forgot-password-form';

export function ForgotPasswordPage() {
  const t = useT();
  const forgot = useForgotPasswordForm();
  return (
    <AuthCard title={t('auth.forgotTitle')}>
      {forgot.isSent ? (
        <Alert kind="success">{t('auth.linkSent')}</Alert>
      ) : (
        <ForgotPasswordForm
          register={forgot.register}
          onSubmit={(event) => {
            void forgot.submit(event);
          }}
          emailError={forgot.emailError}
          isPending={forgot.isPending}
        />
      )}
      <BackToSignIn />
    </AuthCard>
  );
}
