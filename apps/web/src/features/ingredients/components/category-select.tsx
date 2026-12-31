import { useT } from '@/shared/i18n/use-i18n';
import { INGREDIENT_CATEGORIES, type IngredientCategory } from '@mangia/contracts/ingredients';

type Props = { name: string; category: IngredientCategory | null; isBusy: boolean; onChange: (category: IngredientCategory) => void };

/** Where in the store an ingredient is: worked out when it was added, and changed here. */
export function CategorySelect({ name, category, isBusy, onChange }: Props) {
  const t = useT();
  return (
    <select
      className="input w-44 py-1 text-sm sm:w-56"
      aria-label={t('ingredients.categoryOf', { name })}
      value={category ?? ''}
      disabled={isBusy}
      onChange={(event) => {
        onChange(event.target.value as IngredientCategory);
      }}
    >
      {category === null ? (
        <option value="" disabled>
          {t('categories.unsorted')}
        </option>
      ) : null}
      {INGREDIENT_CATEGORIES.map((option) => (
        <option key={option} value={option}>
          {t(`categories.${option}`)}
        </option>
      ))}
    </select>
  );
}
