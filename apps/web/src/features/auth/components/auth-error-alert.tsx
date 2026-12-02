import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { authFailureMessage } from '../model/auth-failure-message';

type Props = { error: unknown };

export function AuthErrorAlert({ error }: Props) {
  const t = useT();
  if (!error) return null;
  return <Alert>{t(authFailureMessage(error))}</Alert>;
}
