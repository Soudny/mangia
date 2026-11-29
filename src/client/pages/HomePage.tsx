import { Link } from 'react-router';
import { useNewOrderCount } from '../features/menus/api';
import { useT, type MessageKey } from '../i18n/i18n';
import { authClient } from '../lib/auth-client';

const CARDS: { to: string; title: MessageKey; body: MessageKey }[] = [
  { to: '/cook', title: 'home.cookTitle', body: 'home.cookBody' },
  { to: '/dishes', title: 'home.cookbookTitle', body: 'home.cookbookBody' },
  { to: '/menus', title: 'home.menusTitle', body: 'home.menusBody' },
  { to: '/lab', title: 'home.labTitle', body: 'home.labBody' },
];

export function HomePage() {
  const t = useT();
  const session = authClient.useSession();
  const orders = useNewOrderCount();
  const newOrders = orders.data?.new ?? 0;
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{t('home.greeting', { name: session.data?.user.name ?? '' })}</h1>
      <p className="mt-2 max-w-prose text-ink-soft">{t('home.intro')}</p>
      {newOrders > 0 && (
        <Link to="/orders" className="mt-6 flex items-center gap-3 rounded-xl border border-tag bg-tag/15 px-4 py-3 font-medium hover:bg-tag/25">
          <span className="num rounded-full bg-tag px-2 text-tag-ink">{newOrders}</span>
          {t('home.newOrders', { count: newOrders })} →
        </Link>
      )}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link key={c.to} to={c.to} className="card block p-5 transition-colors hover:border-accent">
            <div className="font-semibold">{t(c.title)}</div>
            <p className="mt-1 text-sm text-ink-soft">{t(c.body)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
