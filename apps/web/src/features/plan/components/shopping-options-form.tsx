import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  maxStores: number;
  visitCost: string;
  isPlanning: boolean;
  onMaxStoresChange: (maxStores: number) => void;
  onVisitCostChange: (visitCost: string) => void;
  onRun: () => void;
};

const STORE_COUNTS = [1, 2, 3];

export function ShoppingOptionsForm({ maxStores, visitCost, isPlanning, onMaxStoresChange, onVisitCostChange, onRun }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <span className="label">{t('shop.maxStores')}</span>
        <div className="inline-flex rounded-md border border-line p-0.5">
          {STORE_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              className={`num rounded-md px-3 py-1 text-base ${maxStores === count ? 'bg-basil text-on-basil' : 'text-muted'}`}
              onClick={() => {
                onMaxStoresChange(count);
              }}
            >
              {count}
            </button>
          ))}
        </div>
      </div>
      <div title={t('shop.visitCostHelp')}>
        <label className="label" htmlFor="visit-cost">
          {t('shop.visitCost')}
        </label>
        <div className="flex items-center gap-1">
          <input
            id="visit-cost"
            className="input num w-20 text-base"
            inputMode="decimal"
            value={visitCost}
            onChange={(event) => {
              onVisitCostChange(event.target.value);
            }}
          />
          <span className="text-muted">€</span>
        </div>
      </div>
      <button type="button" className="btn-primary" disabled={isPlanning} onClick={onRun}>
        {isPlanning ? t('shop.planning') : t('shop.plan')}
      </button>
    </div>
  );
}
