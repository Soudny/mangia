import { useT } from '@/shared/i18n/use-i18n';

type Props = { count: number; onClear: () => void };

export function SelectionSummary({ count, onClear }: Props) {
  const t = useT();
  return (
    <div className="flex items-center justify-between text-sm">
      <span>{t('cook.selected', { count })}</span>
      <button type="button" className="text-muted hover:underline" onClick={onClear}>
        {t('cook.clearSelection')}
      </button>
    </div>
  );
}
