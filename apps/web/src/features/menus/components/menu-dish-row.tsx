import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
};

export function MenuDishRow({ name, isFirst, isLast, onMove, onRemove }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface px-3 py-2">
      <span className="min-w-0 flex-1 truncate">{name}</span>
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
