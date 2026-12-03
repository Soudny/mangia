import { useT } from '@/shared/i18n/use-i18n';
import { CHAINS, chainName } from '@mangia/contracts/chains';

type Props = {
  chains: readonly string[];
  isEditing: boolean;
  onEdit: () => void;
  onToggle: (chain: string) => void;
};

export function StoreChips({ chains, isEditing, onEdit, onToggle }: Props) {
  const t = useT();
  return (
    <section className="card space-y-2 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{t('shop.stores')}</h2>
        <button type="button" className="text-sm text-basil hover:underline" onClick={onEdit}>
          {isEditing ? t('common.close') : t('shop.changeStores')}
        </button>
      </div>
      {isEditing ? (
        <div className="flex flex-wrap gap-1.5">
          {CHAINS.map((chain) => {
            const isOn = chains.includes(chain.code);
            const isLastOne = isOn && chains.length === 1;
            return (
              <button
                key={chain.code}
                type="button"
                aria-pressed={isOn}
                disabled={isLastOne}
                className={`rounded-full border px-3 py-1 text-sm ${isOn ? 'border-basil bg-basil-soft text-ink' : 'border-line text-muted'}`}
                onClick={() => {
                  onToggle(chain.code);
                }}
              >
                {chain.name}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-sm">{chains.map(chainName).join(', ')}</p>
      )}
    </section>
  );
}
