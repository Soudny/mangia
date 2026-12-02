import { useT } from '@/shared/i18n/use-i18n';

type Props = { staples: readonly { id: number; name: string }[] };

export function StaplesList({ staples }: Props) {
  const t = useT();
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-muted">{t('pantry.staples')}</h2>
      <div className="flex flex-wrap gap-1.5">
        {staples.map((staple) => (
          <span key={staple.id} className="chip">
            {staple.name}
          </span>
        ))}
      </div>
    </section>
  );
}
