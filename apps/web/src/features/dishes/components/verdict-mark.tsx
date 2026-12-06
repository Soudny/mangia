import { useId } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { VerdictBadge } from '@/shared/products/verdict-badge';
import type { ProductVerdict } from '@mangia/contracts/lab';
import { verdictsGiven, type JudgedInDish } from '../model/ingredient-verdicts';

type Props = { name: string; products: JudgedInDish };

const SYMBOLS: Record<ProductVerdict, { symbol: string; tone: string }> = {
  good: { symbol: '✓', tone: 'text-basil' },
  okay: { symbol: '~', tone: 'text-muted' },
  avoid: { symbol: '✕', tone: 'text-danger' },
};

/**
 * Marks an ingredient whose store products were judged in this dish's reviews. Hovering it, or focusing or tapping
 * it, lists which products worked well, were okay, or are to be avoided.
 */
export function VerdictMark({ name, products }: Props) {
  const t = useT();
  const id = useId();
  const given = verdictsGiven(products);
  if (given.length === 0) return null;
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-describedby={id}
        aria-label={t('versions.productVerdicts', { name })}
        className="inline-flex gap-0.5 rounded-full border border-line px-1.5 text-xs leading-5 font-semibold hover:border-line-strong focus-visible:outline-2 focus-visible:outline-basil"
      >
        {given.map((verdict) => (
          <span key={verdict} className={SYMBOLS[verdict].tone}>
            {SYMBOLS[verdict].symbol}
          </span>
        ))}
      </button>
      <span
        id={id}
        role="tooltip"
        className="invisible absolute top-full left-0 z-30 mt-1 w-max max-w-[min(20rem,80vw)] space-y-1 rounded-md border border-line bg-surface p-2 text-xs text-ink opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        <span className="block font-semibold">{t('versions.productVerdictsHelp')}</span>
        {products.map((product) =>
          product.verdict ? (
            <span key={product.ean} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate">{product.label}</span>
              <VerdictBadge verdict={product.verdict} />
            </span>
          ) : null,
        )}
      </span>
    </span>
  );
}
