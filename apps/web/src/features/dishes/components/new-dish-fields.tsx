import type { ReactNode, SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { NewDishValues } from '../hooks/use-new-dish-form';

type Props = {
  register: UseFormRegister<NewDishValues>;
  hasDescription: boolean;
  canSubmit: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
  children: ReactNode;
};

export function NewDishFields({ register, hasDescription, canSubmit, onSubmit, onCancel, children }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="card mb-6 space-y-3 p-4">
      {children}
      <div>
        <label className="label" htmlFor="dish-name">
          {t('dishes.name')}
        </label>
        <input id="dish-name" className="input" autoFocus {...register('name')} />
      </div>
      {hasDescription ? (
        <div>
          <label className="label" htmlFor="dish-desc">
            {t('dishes.description')} <span className="font-normal text-muted">({t('dishes.descriptionHelp')})</span>
          </label>
          <textarea id="dish-desc" className="input" rows={2} {...register('description')} />
        </div>
      ) : null}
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
