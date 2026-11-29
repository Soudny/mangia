import { useT } from '../i18n/i18n';
import { authClient } from '../lib/auth-client';

export function HomePage() {
  const t = useT();
  const session = authClient.useSession();
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{t('home.greeting', { name: session.data?.user.name ?? '' })}</h1>
      <p className="mt-2 max-w-prose text-ink-soft">{t('home.intro')}</p>
    </div>
  );
}
