import { useState } from 'react';
import { useMenus } from '@/shared/api/use-menus';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { MenuCard } from '../components/menu-card';
import { NewMenuPanel } from './new-menu-panel';

export function MenusPage() {
  const t = useT();
  const menus = useMenus();
  const [isCreating, setIsCreating] = useState(false);
  return (
    <div className="max-w-3xl">
      <PageHeader title={t('menus.title')}>
        {isCreating ? null : (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setIsCreating(true);
            }}
          >
            {t('menus.newMenu')}
          </button>
        )}
      </PageHeader>
      <p className="mb-6 text-muted">{t('menus.intro')}</p>
      {isCreating ? (
        <NewMenuPanel
          onCancel={() => {
            setIsCreating(false);
          }}
        />
      ) : null}
      <QueryState query={menus}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState>{t('menus.empty')}</EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((menu) => (
                <li key={menu.id}>
                  <MenuCard menu={menu} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </div>
  );
}
