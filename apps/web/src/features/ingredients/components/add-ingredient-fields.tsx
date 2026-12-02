import type { SubmitEventHandler, ReactNode } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  register: UseFormRegister<{ name: string; isStaple?: boolean }>;
  canSubmit: boolean;
  help: string;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  children: ReactNode;
};

export function AddIngredientFields({ register, canSubmit, help, onSubmit, children }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="card mb-10 p-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-56 flex-1">
          <label className="label" htmlFor="ingredient-name">
            {t('ingredients.name')}
          </label>
          <input
            id="ingredient-name"
            className="input"
            autoComplete="off"
            placeholder={t('ingredients.namePlaceholder')}
            aria-describedby="ingredient-name-help"
            {...register('name')}
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm" title={t('ingredients.stapleHelp')}>
          <input type="checkbox" {...register('isStaple')} />
          {t('ingredients.staple')}
        </label>
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {t('ingredients.add')}
        </button>
      </div>
      <p id="ingredient-name-help" className="mt-2 text-sm text-muted">
        {help}
      </p>
      {children}
    </form>
  );
}
