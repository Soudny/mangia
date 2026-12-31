import { useT } from '@/shared/i18n/use-i18n';
import type { CategoryCount, CategoryFilter } from '../model/category-filter';

type Props = {
  filter: string;
  onFilter: (filter: string) => void;
  category: CategoryFilter;
  categories: readonly CategoryCount[];
  onCategory: (category: CategoryFilter) => void;
};

/** Narrows the list down by a word and by where in the store the ingredients are. */
export function IngredientFilters({ filter, onFilter, category, categories, onCategory }: Props) {
  const t = useT();
  return (
    <div className="mb-3 flex flex-wrap gap-3">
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
      <select
        className="input w-full sm:w-64"
        aria-label={t('ingredients.filterCategory')}
        value={category}
        onChange={(event) => {
          onCategory(event.target.value as CategoryFilter);
        }}
      >
        <option value="all">{t('ingredients.allCategories')}</option>
        {categories.map(({ value, count }) => (
          <option key={value} value={value}>
            {`${t(`categories.${value}`)} (${String(count)})`}
          </option>
        ))}
      </select>
    </div>
  );
}
