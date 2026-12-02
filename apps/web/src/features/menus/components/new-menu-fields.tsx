import type { ReactNode, SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  register: UseFormRegister<{ name: string; description?: string | null }>;
  canSubmit: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onCancel: () => void;
  children: ReactNode;
};

export function NewMenuFields({ register, canSubmit, onSubmit, onCancel, children }: Props) {
  const t = useT();
  return (
    <form onSubmit={onSubmit} className="card mb-6 space-y-3 p-4">
      {children}
      <div>
        <label className="label" htmlFor="menu-name">
          {t('menus.name')}
        </label>
        <input id="menu-name" className="input" autoFocus placeholder={t('menus.namePlaceholder')} {...register('name')} />
      </div>
      <div>
        <label className="label" htmlFor="menu-note">
          {t('menus.note')}
        </label>
        <input id="menu-note" className="input" placeholder={t('menus.notePlaceholder')} {...register('description')} />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {t('menus.create')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
