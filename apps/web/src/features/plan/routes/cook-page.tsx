import { Link, useSearchParams } from 'react-router';
import { useMenus } from '@/shared/api/use-menus';
import { useT } from '@/shared/i18n/use-i18n';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useSuggestions } from '../api/use-suggestions';
import { MenuFilter } from '../components/menu-filter';
import { SelectionSummary } from '../components/selection-summary';
import { SuggestionList } from '../components/suggestion-list';
import { useDishSelection } from '../hooks/use-dish-selection';
import { parseMenuId } from '../model/menu-param';
import { MenuSuggester } from './menu-suggester';
import { ShoppingPanel } from './shopping-panel';

export function CookPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const menuId = parseMenuId(params.get('menu'));
  const menus = useMenus();
  const suggestions = useSuggestions(menuId);
  const selection = useDishSelection();

  return (
    <div>
      <PageHeader title={t('cook.title')}>
        <Link to="/pantry" className="btn-secondary">
          {t('cook.editPantry')}
        </Link>
      </PageHeader>
      <MenuFilter
        menus={menus.data ?? []}
        menuId={menuId}
        onChange={(value) => {
          selection.clear();
          setParams(value ? { menu: value } : {});
        }}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-6">
          <QueryState query={suggestions}>
            {(data) => <SuggestionList suggestions={data} isSelected={selection.isSelected} onToggle={selection.toggle} />}
          </QueryState>
        </div>
        <aside className="space-y-6">
          <MenuSuggester menuId={menuId} onSelect={selection.replace} />
          {selection.selected.length > 0 ? <SelectionSummary count={selection.selected.length} onClear={selection.clear} /> : null}
          <ShoppingPanel key={selection.selected.join(',')} dishIds={selection.selected} />
        </aside>
      </div>
    </div>
  );
}
