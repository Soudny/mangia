import { useT } from '@/shared/i18n/use-i18n';

type Props = { isFirst: boolean; isLast: boolean; onMove: (by: number) => void; onRemove: () => void };

export function LineControls({ isFirst, isLast, onMove, onRemove }: Props) {
  const t = useT();
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className="btn-ghost px-2 py-1"
        disabled={isFirst}
        onClick={() => {
          onMove(-1);
        }}
        aria-label={t('versions.moveUp')}
      >
        ↑
      </button>
      <button
        type="button"
        className="btn-ghost px-2 py-1"
        disabled={isLast}
        onClick={() => {
          onMove(1);
        }}
        aria-label={t('versions.moveDown')}
      >
        ↓
      </button>
      <button type="button" className="btn-ghost px-2 py-1 text-danger" onClick={onRemove} aria-label={t('common.remove')}>
        ✕
      </button>
    </div>
  );
}
