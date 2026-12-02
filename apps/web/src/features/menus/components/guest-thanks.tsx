import { useT } from '@/shared/i18n/use-i18n';

type Props = { guestName: string; onOrderAgain: () => void };

export function GuestThanks({ guestName, onOrderAgain }: Props) {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-paper px-6 text-center">
      <div className="mb-4 text-5xl text-basil">✓</div>
      <h1 className="text-2xl font-semibold">{t('guest.thanks', { name: guestName })}</h1>
      <p className="mt-2 text-muted">{t('guest.thanksBody')}</p>
      <button type="button" className="btn-secondary mt-8" onClick={onOrderAgain}>
        {t('guest.another')}
      </button>
    </main>
  );
}
