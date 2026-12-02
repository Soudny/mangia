import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onRename: (name: string) => void;
  onMove: (by: number) => void;
  onRemove: () => void;
  children: ReactNode;
};

export function SectionCard({ name, isFirst, isLast, onRename, onMove, onRemove, children }: Props) {
  const t = useT();
  return (
    <div className="rounded-md border border-line bg-paper p-3">
      <div className="mb-2 flex items-center gap-2">
        <input
          className="input font-semibold"
          placeholder={t('menus.sectionPlaceholder')}
          aria-label={t('menus.sectionName')}
          value={name}
          onChange={(event) => {
            onRename(event.target.value);
          }}
        />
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
        <button type="button" className="btn-ghost px-2 py-1 text-danger" aria-label={t('common.remove')} onClick={onRemove}>
          ✕
        </button>
      </div>
      {children}
    </div>
  );
}
