import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

type Props = { dishId: number; dishName: string };

export function DishLabHeader({ dishId, dishName }: Props) {
  const t = useT();
  return (
    <>
      <Link to={`/dishes/${String(dishId)}`} className="text-sm text-muted hover:text-ink">
        ← {dishName}
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold tracking-tight">{t('lab.dishLab', { name: dishName })}</h1>
    </>
  );
}
