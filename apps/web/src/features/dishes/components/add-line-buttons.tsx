import { useT } from '@/shared/i18n/use-i18n';

type Props = { onAddItem: () => void; onAddChoice: () => void };

export function AddLineButtons({ onAddItem, onAddChoice }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      <button type="button" className="btn-secondary" onClick={onAddItem}>
        + {t('versions.addItem')}
      </button>
      <button type="button" className="btn-secondary" onClick={onAddChoice}>
        + {t('versions.addChoice')}
      </button>
    </div>
  );
}
