import { useT } from '@/shared/i18n/use-i18n';
import { PRODUCT_VERDICTS, type ProductVerdict } from '@mangia/contracts/lab';

type Props = { product: string; value: ProductVerdict | null; onChange: (verdict: ProductVerdict | null) => void };

const ACTIVE: Record<ProductVerdict, string> = {
  good: 'border-basil bg-basil text-on-basil',
  okay: 'border-line-strong bg-line text-ink',
  avoid: 'border-danger bg-danger text-paper',
};

/** How a product worked in the dish: well, okay, or one to avoid. Picking the chosen one again unsays it. */
export function VerdictPicker({ product, value, onChange }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={t('plan.verdictFor', { product })}>
      {PRODUCT_VERDICTS.map((verdict) => (
        <button
          key={verdict}
          type="button"
          role="radio"
          aria-checked={value === verdict}
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${value === verdict ? ACTIVE[verdict] : 'border-line text-muted hover:text-ink'}`}
          onClick={() => {
            onChange(value === verdict ? null : verdict);
          }}
        >
          {t(`lab.verdict.${verdict}`)}
        </button>
      ))}
    </div>
  );
}
