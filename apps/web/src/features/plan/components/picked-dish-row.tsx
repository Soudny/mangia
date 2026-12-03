import { useT } from '@/shared/i18n/use-i18n';
import { MAX_PORTIONS } from '@mangia/contracts/plan';

type Props = { name: string; portions: number; onPortionsChange: (portions: number) => void; onRemove: () => void };

export function PickedDishRow({ name, portions, onPortionsChange, onRemove }: Props) {
  const t = useT();
  return (
    <li className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <label className="flex items-center gap-1 text-sm text-muted">
        <input
          type="number"
          min={1}
          max={MAX_PORTIONS}
          className="input num w-16 py-1 text-base"
          aria-label={t('cook.portionsFor', { name })}
          value={portions}
          onChange={(event) => {
            onPortionsChange(Number(event.target.value));
          }}
        />
        {t('cook.portions')}
      </label>
      <button type="button" className="btn-ghost px-2 py-1 text-danger" aria-label={t('common.remove')} onClick={onRemove}>
        ✕
      </button>
    </li>
  );
}
