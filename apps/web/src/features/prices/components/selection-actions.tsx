import { useT } from '@/shared/i18n/use-i18n';

type Props = { onSelectAll: () => void; onClear: () => void };

export function SelectionActions({ onSelectAll, onClear }: Props) {
  const t = useT();
  return (
    <>
      <button type="button" className="btn-ghost" onClick={onSelectAll}>
        {t('stores.selectAll')}
      </button>
      <button type="button" className="btn-ghost" onClick={onClear}>
        {t('stores.clear')}
      </button>
    </>
  );
}
