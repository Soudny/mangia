import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetailsValues } from '../hooks/use-dish-details-form';
import { toCourse } from '../model/course-value';
import { toOptionalId } from '../model/optional-id';
import { CourseSelect } from './course-select';

type Named = { id: number; name: string };

type Props = {
  register: UseFormRegister<DishDetailsValues>;
  /** Ingredients a component can be bought as; null for a dish. */
  storeBoughtChoices: Named[] | null;
  canSave: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
};

export function DishDetailsForm({ register, storeBoughtChoices, canSave, onSubmit, onCancel }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="card space-y-3 p-4">
      <input className="input text-lg font-semibold" aria-label={t('dishes.name')} {...register('name')} />
      <textarea
        className="input"
        rows={2}
        placeholder={t('dishes.description')}
        aria-label={t('dishes.description')}
        {...register('description')}
      />
      {storeBoughtChoices ? null : <CourseSelect id="dish-course" registration={register('course', { setValueAs: toCourse })} />}
      {storeBoughtChoices ? (
        <div>
          <label className="label" htmlFor="dish-store-bought">
            {t('dishes.storeBought')}
          </label>
          <select id="dish-store-bought" className="input sm:w-80" {...register('storeBoughtIngredientId', { setValueAs: toOptionalId })}>
            <option value="">{t('dishes.storeBoughtNone')}</option>
            {storeBoughtChoices.map((ingredient) => (
              <option key={ingredient.id} value={ingredient.id}>
                {ingredient.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">{t('dishes.storeBoughtHelp')}</p>
        </div>
      ) : null}
      {storeBoughtChoices ? (
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="size-4 shrink-0" aria-describedby="dish-can-freeze-help" {...register('canFreeze')} />
            {t('dishes.canFreeze')}
          </label>
          <p id="dish-can-freeze-help" className="mt-1 text-xs text-muted">
            {t('dishes.canFreezeHelp')}
          </p>
        </div>
      ) : null}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={!canSave}>
          {t('common.save')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
