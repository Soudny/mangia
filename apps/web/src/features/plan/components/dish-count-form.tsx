import { useT } from '@/shared/i18n/use-i18n';
import { clampDishCount, MAX_DISH_COUNT } from '../model/dish-count';

type Props = { count: number; isPending: boolean; onCountChange: (count: number) => void; onSuggest: () => void };

export function DishCountForm({ count, isPending, onCountChange, onSuggest }: Props) {
  const t = useT();
  return (
    <div className="flex items-end gap-2">
      <div>
        <label className="label" htmlFor="suggest-n">
          {t('cook.howMany')}
        </label>
        <input
          id="suggest-n"
          type="number"
          min={1}
          max={MAX_DISH_COUNT}
          className="input num w-20 text-base"
          value={count}
          onChange={(event) => {
            onCountChange(clampDishCount(event.target.value));
          }}
        />
      </div>
      <button type="button" className="btn-secondary" disabled={isPending} onClick={onSuggest}>
        {t('cook.suggest')}
      </button>
    </div>
  );
}
