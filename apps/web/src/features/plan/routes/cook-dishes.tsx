import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { DishSuggestion } from '@mangia/contracts/plan';
import { CourseFilterChips } from '../components/course-filter-chips';
import { SuggestionList } from '../components/suggestion-list';
import { useDishPicks } from '../hooks/use-dish-picks';
import { byCourse, courseFilters, type CourseFilter } from '../model/course-filter';
import { MenuSuggester } from './menu-suggester';
import { PickedDishesPanel } from './picked-dishes-panel';

type Props = { dishes: DishSuggestion[]; menuId: number | undefined };

/** The dishes to choose from, grouped by course, and the ones picked with their portions. */
export function CookDishes({ dishes, menuId }: Props) {
  const t = useT();
  const [filter, setFilter] = useState<CourseFilter>('all');
  const selection = useDishPicks(dishes);
  const filters = courseFilters(dishes);
  const shownFilter = filters.includes(filter) ? filter : 'all';
  const nameOf = (id: number) => dishes.find((dish) => dish.id === id)?.name ?? '…';
  const versionsOf = (id: number) => dishes.find((dish) => dish.id === id)?.versions ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-4">
        {dishes.length === 0 ? (
          <EmptyState>{t('cook.noDishes')}</EmptyState>
        ) : (
          <>
            {filters.length > 2 ? <CourseFilterChips filters={filters} value={shownFilter} onChange={setFilter} /> : null}
            <SuggestionList groups={byCourse(dishes, shownFilter)} isPicked={selection.isPicked} onToggle={selection.toggle} />
          </>
        )}
      </div>
      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <PickedDishesPanel selection={selection} nameOf={nameOf} versionsOf={versionsOf} />
        <MenuSuggester menuId={menuId} onSelect={selection.replace} />
      </aside>
    </div>
  );
}
