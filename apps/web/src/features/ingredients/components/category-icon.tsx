import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientCategory } from '@mangia/contracts/ingredients';
import { CATEGORY_ICONS } from '../model/category-icons';

type Props = { category: IngredientCategory | null };

/** Where in the store an ingredient is, at a glance; the category's name is beside it, so it is not read out. */
export function CategoryIcon({ category }: Props) {
  const t = useT();
  const key = category ?? 'unsorted';
  const colors = category === null ? 'bg-paper text-muted' : 'bg-basil-soft text-basil';
  return (
    <span className={`flex size-9 items-center justify-center rounded-md ${colors}`} title={t(`categories.${key}`)} aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false" className="size-6">
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {CATEGORY_ICONS[key].map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
      </svg>
    </span>
  );
}
