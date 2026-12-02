import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  register: UseFormRegister<{ name: string }>;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
};

export function IngredientNameForm({ register, onSubmit, onCancel }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-wrap items-center gap-2">
      <input className="input max-w-56" aria-label={t('ingredients.name')} {...register('name')} />
      <button type="submit" className="btn-primary">
        {t('common.save')}
      </button>
      <button type="button" className="btn-ghost" onClick={onCancel}>
        {t('common.cancel')}
      </button>
    </form>
  );
}
