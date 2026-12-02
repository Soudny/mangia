import { useT } from '@/shared/i18n/use-i18n';
import { DISH_KINDS, type DishKind } from '@mangia/contracts/cookbook';

type Props = { kind: DishKind; onChange: (kind: DishKind) => void };

export function DishKindTabs({ kind, onChange }: Props) {
  const t = useT();
  return (
    <div className="mb-4 inline-flex rounded-md border border-line bg-surface p-1" role="tablist">
      {DISH_KINDS.map((tabKind) => (
        <button
          key={tabKind}
          type="button"
          role="tab"
          aria-selected={kind === tabKind}
          className={`rounded-md px-3 py-1.5 text-sm ${kind === tabKind ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
          onClick={() => {
            onChange(tabKind);
          }}
        >
          {t(tabKind === 'dish' ? 'dishes.dishes' : 'dishes.components')}
        </button>
      ))}
    </div>
  );
}
