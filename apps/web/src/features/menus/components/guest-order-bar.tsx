import { useT } from '@/shared/i18n/use-i18n';

type Props = { count: number; onOrder: () => void };

export function GuestOrderBar({ count, onOrder }: Props) {
  const t = useT();
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),1rem)] backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <span className="text-sm text-muted">{t('guest.selected', { count })}</span>
        <button type="button" className="btn-primary px-6 py-3 text-base" onClick={onOrder}>
          {t('guest.order')}
        </button>
      </div>
    </div>
  );
}
