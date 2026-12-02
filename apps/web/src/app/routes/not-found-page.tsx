import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

export function NotFoundPage() {
  const t = useT();
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-muted">{t('common.notFound')}</p>
      <Link to="/" className="btn-secondary mt-6">
        {t('common.back')}
      </Link>
    </main>
  );
}
