import { useT } from '@/shared/i18n/use-i18n';
import type { MoveTarget } from '../model/draft-layout';

type Props = {
  name: string;
  targets: MoveTarget[];
  isFirst: boolean;
  isLast: boolean;
  onMoveTo: (bucket: number) => void;
  onMove: (by: number) => void;
  onRemove: () => void;
};

export function MenuDishRow({ name, targets, isFirst, isLast, onMoveTo, onMove, onRemove }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface px-3 py-2">
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <select
        className="input w-auto py-1 text-sm"
        value=""
        aria-label={t('menus.moveTo')}
        onChange={(event) => {
          if (event.target.value !== '') onMoveTo(Number(event.target.value));
        }}
      >
        <option value="">{t('menus.moveTo')}</option>
        {targets.map((target) => (
          <option key={target.bucket} value={target.bucket}>
            {target.label}
          </option>
        ))}
      </select>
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
