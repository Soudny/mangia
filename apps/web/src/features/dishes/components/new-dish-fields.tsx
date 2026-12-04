import type { ReactNode, SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { NewDishValues } from '../hooks/use-new-dish-form';
import { toCourse } from '../model/course-value';
import { CourseSelect } from './course-select';

type Props = {
  register: UseFormRegister<NewDishValues>;
  hasDescription: boolean;
  hasInvalidMakeAhead: boolean;
  canSubmit: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
  /** The read recipe's ingredients, shown under the instructions. */
  ingredientList?: ReactNode;
  /** The dish's photo, shown under its description. */
  photo?: ReactNode;
  children: ReactNode;
};

export function NewDishFields({
  register,
  hasDescription,
  hasInvalidMakeAhead,
  canSubmit,
  onSubmit,
  onCancel,
  ingredientList,
  photo,
  children,
}: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {children}
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem_8rem]">
        <div>
          <label className="label" htmlFor="dish-name">
            {t('dishes.name')}
          </label>
          <input id="dish-name" className="input" {...register('name')} />
        </div>
        <div>
          <label className="label" htmlFor="dish-servings">
            {t('versions.servings')}
          </label>
          <input id="dish-servings" className="input" inputMode="numeric" {...register('servings')} />
        </div>
        <div>
          <label className="label" htmlFor="dish-make-ahead" title={t('timing.makeAheadHelp')}>
            {t('timing.makeAhead')}
          </label>
          <input
            id="dish-make-ahead"
            className="input"
            placeholder={t('timing.makeAheadPlaceholder')}
            aria-invalid={hasInvalidMakeAhead}
            aria-describedby="dish-make-ahead-help"
            {...register('makeAhead')}
          />
        </div>
        <p id="dish-make-ahead-help" className={`text-xs sm:col-span-3 ${hasInvalidMakeAhead ? 'text-danger' : 'text-muted'}`}>
          {t(hasInvalidMakeAhead ? 'versions.invalidMakeAhead' : 'timing.makeAheadHelp')}
        </p>
      </div>
      {hasDescription ? (
        <div>
          <label className="label" htmlFor="dish-desc">
            {t('dishes.description')} <span className="font-normal text-muted">({t('dishes.descriptionHelp')})</span>
          </label>
          <textarea id="dish-desc" className="input" rows={2} {...register('description')} />
        </div>
      ) : null}
      {hasDescription ? <CourseSelect id="dish-course" registration={register('course', { setValueAs: toCourse })} /> : null}
      {photo}
      <div>
        <label className="label" htmlFor="dish-instructions">
          {t('versions.instructions')}
        </label>
        <textarea
          id="dish-instructions"
          className="input min-h-32 font-[inherit] leading-relaxed"
          placeholder={t('versions.instructionsPlaceholder')}
          {...register('instructions')}
        />
        <p className="mt-1 text-xs text-muted">{t('timing.inMethodHelp')}</p>
      </div>
      {ingredientList}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {t('dishes.create')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
