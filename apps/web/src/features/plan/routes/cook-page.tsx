import { Link, useSearchParams } from 'react-router';
import { useMenus } from '@/shared/api/use-menus';
import { useT } from '@/shared/i18n/use-i18n';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useSuggestions } from '../api/use-suggestions';
import { MenuFilter } from '../components/menu-filter';
import { parseMenuId } from '../model/menu-param';
import { CookDishes } from './cook-dishes';

export function CookPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const menuId = parseMenuId(params.get('menu'));
  const menus = useMenus();
  const suggestions = useSuggestions(menuId);

  return (
    <div>
      <PageHeader title={t('cook.title')}>
        <Link to="/shopping" className="btn-secondary">
          {t('cook.shoppingPlans')}
        </Link>
      </PageHeader>
      <p className="mb-4 text-muted">{t('cook.intro')}</p>
      {(menus.data ?? []).length > 0 ? (
        <MenuFilter
          menus={menus.data ?? []}
          menuId={menuId}
          onChange={(value) => {
            setParams(value ? { menu: value } : {});
          }}
        />
      ) : null}
      <QueryState query={suggestions}>{(data) => <CookDishes key={menuId ?? 'all'} dishes={data.dishes} menuId={menuId} />}</QueryState>
    </div>
  );
}
