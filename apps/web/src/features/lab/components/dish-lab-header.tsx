import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

type Props = { dishId: number; dishName: string; children: ReactNode };

export function DishLabHeader({ dishId, dishName, children }: Props) {
  const t = useT();
  return (
    <>
      <Link to={`/dishes/${String(dishId)}`} className="text-sm text-muted hover:text-ink">
        ← {dishName}
      </Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{t('lab.dishLab', { name: dishName })}</h1>
        {children}
      </div>
    </>
  );
}
