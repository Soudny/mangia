import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientCategory } from '@mangia/contracts/ingredients';
import { CategoryIcon } from './category-icon';

type Props = { name: string; category: IngredientCategory | null; isBusy: boolean; onClick: () => void };

/** Where in the store an ingredient is, as an icon with its name; pressing it is how to move it to another category. */
export function CategoryButton({ name, category, isBusy, onClick }: Props) {
  const t = useT();
  const key = category ?? 'unsorted';
  const colors = category === null ? 'bg-paper text-muted' : 'bg-basil-soft text-basil';
  const label = t(`categories.${key}`);
  return (
    <button
      type="button"
      className="group flex w-full min-w-0 flex-col items-center gap-1 rounded-md text-center text-[11px] leading-tight text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-basil disabled:opacity-50 @4xl:flex-row @4xl:gap-2.5 @4xl:text-left @4xl:text-sm"
      aria-label={`${t('ingredients.categoryOf', { name })}, ${label}`}
      aria-haspopup="dialog"
      title={t('ingredients.changeCategory')}
      disabled={isBusy}
      onClick={onClick}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-md group-hover:ring-2 group-hover:ring-basil/40 ${colors}`}
      >
        <CategoryIcon category={key} className="size-6" />
      </span>
      <span className="max-w-full min-w-0 wrap-break-word">{label}</span>
    </button>
  );
}
