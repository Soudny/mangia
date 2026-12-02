import { useT } from '@/shared/i18n/use-i18n';

export function MenuNotAvailable() {
  const t = useT();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-6 text-center text-muted">
      <p>{t('guest.notAvailable')}</p>
    </main>
  );
}
