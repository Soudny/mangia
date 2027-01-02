import { useT } from '@/shared/i18n/use-i18n';
import type { CategoryCount, CategoryFilter } from '../model/category-filter';
import { CategoryPills } from './category-pills';

type Props = {
  filter: string;
  onFilter: (filter: string) => void;
  category: CategoryFilter;
  /** How many ingredients there are in all. */
  total: number;
  categories: readonly CategoryCount[];
  onCategory: (category: CategoryFilter) => void;
};

/** Narrows the list down by a word and by where in the store the ingredients are. */
export function IngredientFilters({ filter, onFilter, category, total, categories, onCategory }: Props) {
  const t = useT();
  return (
    <div className="mb-3 space-y-3">
      <input
        type="search"
        className="input w-full sm:w-72"
        placeholder={t('ingredients.filter')}
        aria-label={t('ingredients.filter')}
        value={filter}
        onChange={(event) => {
          onFilter(event.target.value);
        }}
      />
      <CategoryPills value={category} total={total} categories={categories} onChange={onCategory} />
    </div>
  );
}
