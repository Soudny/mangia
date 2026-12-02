import { useT } from '@/shared/i18n/use-i18n';

type Extras = { quantity: string; unit: string; note: string };

type Props = { extras: Extras; onChange: (extras: Partial<Extras>) => void };

export function LineExtrasFields({ extras, onChange }: Props) {
  const t = useT();
  return (
    <>
      <input
        className="input w-20"
        inputMode="decimal"
        placeholder={t('versions.quantity')}
        aria-label={t('versions.quantity')}
        value={extras.quantity}
        onChange={(event) => {
          onChange({ quantity: event.target.value });
        }}
      />
      <input
        className="input w-20"
        placeholder={t('versions.unit')}
        aria-label={t('versions.unit')}
        value={extras.unit}
        onChange={(event) => {
          onChange({ unit: event.target.value });
        }}
      />
      <input
        className="input w-full sm:w-40"
        placeholder={t('versions.note')}
        aria-label={t('versions.note')}
        value={extras.note}
        onChange={(event) => {
          onChange({ note: event.target.value });
        }}
      />
    </>
  );
}
