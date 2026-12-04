import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { RenameValues } from '../hooks/use-rename-ingredient-form';

type Props = {
  register: UseFormRegister<RenameValues>;
  isSaving: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
};

/** The ingredient's name and its Croatian and English names. */
export function IngredientNameForm({ register, isSaving, onSubmit, onCancel }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="text-xs text-muted">
          {t('ingredients.name')}
          <input className="input mt-1" {...register('name')} />
        </label>
        <label className="text-xs text-muted">
          {t('ingredients.nameHr')}
          <input className="input mt-1" lang="hr" {...register('nameHr')} />
        </label>
        <label className="text-xs text-muted">
          {t('ingredients.nameEn')}
          <input className="input mt-1" lang="en" {...register('nameEn')} />
        </label>
      </div>
      <p className="text-xs text-muted">{t('ingredients.namesHelp')}</p>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={isSaving}>
          {t('common.save')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
