import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { HomeCardEntry } from './home-cards';

type Props = { card: HomeCardEntry };

export function HomeCard({ card }: Props) {
  const t = useT();
  return (
    <Link to={card.to} className="card block p-5 transition-colors hover:border-basil">
      <div className="font-semibold">{t(card.title)}</div>
      <p className="mt-1 text-sm text-muted">{t(card.body)}</p>
    </Link>
  );
}
