import { useSearchParams } from 'react-router';
import { useDishes } from '@/shared/api/use-dishes';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import type { DishKind } from '@mangia/contracts/cookbook';
import { DishGrid } from '../components/dish-grid';
import { DishKindTabs } from '../components/dish-kind-tabs';
import { NewDishPanel } from './new-dish-panel';

export function DishesPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const kind: DishKind = params.get('kind') === 'component' ? 'component' : 'dish';
  const dishes = useDishes(kind);
  return (
    <div>
      <PageHeader title={t('dishes.title')} />
      <DishKindTabs
        kind={kind}
        onChange={(next) => {
          setParams(next === 'dish' ? {} : { kind: next });
        }}
      />
      {kind === 'component' ? <p className="mb-4 text-sm text-muted">{t('dishes.componentsHelp')}</p> : null}
      <NewDishPanel kind={kind} />
      <QueryState query={dishes}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState>{t(kind === 'dish' ? 'dishes.emptyDishes' : 'dishes.emptyComponents')}</EmptyState>
          ) : (
            <DishGrid dishes={list} />
          )
        }
      </QueryState>
    </div>
  );
}
