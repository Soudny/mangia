import { useT } from '@/shared/i18n/use-i18n';
import type { CategoryCount, CategoryFilter } from '../model/category-filter';
import { CategoryIcon } from './category-icon';

type Props = { value: CategoryFilter; total: number; categories: readonly CategoryCount[]; onChange: (category: CategoryFilter) => void };

/** One pill per category the cook has ingredients in; pressing the picked one shows everything again. */
export function CategoryPills({ value, total, categories, onChange }: Props) {
  const t = useT();
  const pills: { value: CategoryFilter; count: number }[] = [{ value: 'all', count: total }, ...categories];
  return (
    // On a phone they are one row that scrolls sideways, so they don't push the list off the screen.
    <div
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      role="group"
      aria-label={t('ingredients.filterCategory')}
    >
      {pills.map((pill) => {
        const isPicked = pill.value === value;
        return (
          <button
            key={pill.value}
            type="button"
            aria-pressed={isPicked}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm whitespace-nowrap ${isPicked ? 'border-basil bg-basil text-on-basil' : 'border-line bg-surface text-muted hover:text-ink'}`}
            onClick={() => {
              onChange(isPicked ? 'all' : pill.value);
            }}
          >
            {pill.value === 'all' ? null : <CategoryIcon category={pill.value} className="size-5" />}
            {t(pill.value === 'all' ? 'ingredients.allCategories' : `categories.${pill.value}`)}
            <span className="num">{pill.count}</span>
          </button>
        );
      })}
    </div>
  );
}
