import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

export function BackToSignIn() {
  const t = useT();
  return (
    <p className="mt-6 text-center text-sm">
      <Link to="/login" className="text-basil hover:underline">
        {t('auth.backToSignIn')}
      </Link>
    </p>
  );
}
