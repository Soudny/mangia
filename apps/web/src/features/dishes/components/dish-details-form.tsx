import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetailsValues } from '../hooks/use-dish-details-form';

type Props = {
  register: UseFormRegister<DishDetailsValues>;
  canSave: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
};

export function DishDetailsForm({ register, canSave, onSubmit, onCancel }: Props) {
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
