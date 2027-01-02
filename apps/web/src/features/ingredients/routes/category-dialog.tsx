import { useT } from '@/shared/i18n/use-i18n';
import { Modal } from '@/shared/ui/modal';
import { INGREDIENT_CATEGORIES, type IngredientCategory } from '@mangia/contracts/ingredients';
import { CategoryIcon } from '../components/category-icon';

type Props = { name: string; category: IngredientCategory | null; onPick: (category: IngredientCategory) => void; onClose: () => void };

/** Every category with its icon, in the order of the store: one press moves the ingredient there. */
export function CategoryDialog({ name, category, onPick, onClose }: Props) {
  const t = useT();
  return (
    <Modal title={t('ingredients.categoryOf', { name })} onClose={onClose}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {INGREDIENT_CATEGORIES.map((option) => (
          <li key={option}>
            <button
              type="button"
              aria-pressed={option === category}
              className={`flex h-full w-full flex-col items-center gap-1.5 rounded-md border px-2 py-3 text-center text-sm leading-tight hover:border-basil hover:bg-basil-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-basil ${option === category ? 'border-basil bg-basil-soft font-semibold' : 'border-line'}`}
              onClick={() => {
                onPick(option);
              }}
            >
              <CategoryIcon category={option} className="size-7 text-basil" />
              {t(`categories.${option}`)}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
