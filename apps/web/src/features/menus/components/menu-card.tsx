import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { MenuListItem } from '@mangia/contracts/menus';

type Props = { menu: MenuListItem };

export function MenuCard({ menu }: Props) {
  const t = useT();
  return (
    <Link to={`/menus/${String(menu.id)}`} className="card block h-full p-4 hover:border-basil">
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold">{menu.name}</span>
        <span className={`chip ${menu.isPublic ? 'border-basil/50 text-basil' : ''}`}>
          {t(menu.isPublic ? 'menus.visible' : 'menus.hidden')}
        </span>
      </div>
      {menu.description ? <p className="mt-1 text-sm text-muted">{menu.description}</p> : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="chip">{t('menus.dishes', { count: menu.dishCount })}</span>
        {menu.newOrderCount > 0 ? (
          <span className="chip border-basil/50 bg-basil-soft text-ink">{t('menus.newOrders', { count: menu.newOrderCount })}</span>
        ) : null}
      </div>
    </Link>
  );
}
