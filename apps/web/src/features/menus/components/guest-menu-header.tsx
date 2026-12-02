import { useT } from '@/shared/i18n/use-i18n';

type Props = { name: string; description: string | null };

export function GuestMenuHeader({ name, description }: Props) {
  const t = useT();
  return (
    <header className="mx-auto max-w-lg px-6 pt-12 pb-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
      <div className="mx-auto my-4 h-px w-16 bg-basil/60" />
      {description ? <p className="text-muted">{description}</p> : null}
      <p className="mt-3 text-sm text-muted">{t('guest.chooseHint')}</p>
    </header>
  );
}
