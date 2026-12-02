import type { SubmitEventHandler } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { MenuDish } from '@mangia/contracts/menus';

type Props = {
  dishes: MenuDish[];
  register: UseFormRegister<{ guestName: string; note?: string | null }>;
  error: string | null;
  isSending: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onRemove: (dishId: number) => void;
  onClose: () => void;
};

export function OrderSheetForm({ dishes, register, error, isSending, onSubmit, onRemove, onClose }: Props) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center sm:items-center">
      <button type="button" tabIndex={-1} aria-label={t('common.close')} className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-lg rounded-t-lg bg-surface px-5 pt-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] sm:rounded-lg"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('guest.review')}</h2>
          <button type="button" className="btn-ghost px-2 py-1" onClick={onClose} aria-label={t('common.close')}>
            ✕
          </button>
        </div>
        <ul className="mb-4 space-y-1">
          {dishes.map((dish) => (
            <li key={dish.id} className="flex items-center justify-between gap-2">
              <span>{dish.name}</span>
              <button
                type="button"
                className="text-sm text-muted underline"
                onClick={() => {
                  onRemove(dish.id);
                }}
              >
                {t('guest.remove')}
              </button>
            </li>
          ))}
        </ul>
        <div className="space-y-3">
          <div>
            <label className="label" htmlFor="guest-name">
              {t('guest.yourName')}
            </label>
            <input id="guest-name" className="input py-3 text-base" autoComplete="given-name" {...register('guestName')} />
          </div>
          <div>
            <label className="label" htmlFor="guest-note">
              {t('guest.note')} <span className="font-normal text-muted">({t('common.optional')})</span>
            </label>
            <textarea id="guest-note" className="input text-base" rows={2} {...register('note')} />
          </div>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-primary w-full py-3 text-base" disabled={isSending}>
            {isSending ? t('guest.sending') : t('guest.send')}
          </button>
        </div>
      </form>
    </div>
  );
}
