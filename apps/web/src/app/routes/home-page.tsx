import { Link } from 'react-router';
import { useNewOrderCount } from '@/features/menus';
import { authClient } from '@/shared/auth/auth-client';
import { useT } from '@/shared/i18n/use-i18n';
import { HomeCard } from './home-card';
import { HOME_CARDS } from './home-cards';

export function HomePage() {
  const t = useT();
  const session = authClient.useSession();
  const orders = useNewOrderCount();
  const newOrders = orders.data?.new ?? 0;
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{t('home.greeting', { name: session.data?.user.name ?? '' })}</h1>
      <p className="mt-2 max-w-prose text-muted">{t('home.intro')}</p>
      {newOrders > 0 ? (
        <Link
          to="/orders"
          className="mt-6 flex items-center gap-3 rounded-md border border-basil/30 bg-basil-soft px-4 py-3 font-semibold hover:border-basil"
        >
          <span className="num rounded-full bg-basil px-2 text-on-basil">{newOrders}</span>
          {t('home.newOrders', { count: newOrders })} →
        </Link>
      ) : null}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {HOME_CARDS.map((card) => (
          <HomeCard key={card.to} card={card} />
        ))}
      </div>
    </div>
  );
}
