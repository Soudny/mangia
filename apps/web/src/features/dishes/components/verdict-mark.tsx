import { useId } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { PriceTagIcon } from '@/shared/ui/price-tag-icon';
import type { ProductVerdict } from '@mangia/contracts/lab';
import { markTone, verdictSections, type JudgedInDish } from '../model/ingredient-verdicts';

type Props = { name: string; products: JudgedInDish };

const TONES: Record<ProductVerdict, string> = {
  good: 'text-basil',
  okay: 'text-muted',
  avoid: 'text-danger',
};

/**
 * Marks an ingredient whose store products were judged in this dish's reviews with the Mangia price tag, tinted by
 * the news: red when one is to be avoided, basil when one works well. Hovering, focusing or tapping it lists the
 * products in sections: work well, okay, avoid.
 */
export function VerdictMark({ name, products }: Props) {
  const t = useT();
  const id = useId();
  const sections = verdictSections(products);
  if (sections.length === 0) return null;
  return (
    <span className="group inline-flex self-center sm:relative">
      <button
        type="button"
        aria-describedby={id}
        aria-label={t('versions.productVerdicts', { name })}
        className={`rounded-sm p-0.5 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-basil ${TONES[markTone(sections)]}`}
      >
        <PriceTagIcon className="size-5" />
      </button>
      <span
        id={id}
        role="tooltip"
        className="invisible absolute inset-x-0 top-full z-30 mt-1 sm:right-auto sm:w-72 space-y-2 rounded-md border border-line bg-surface p-3 text-xs text-ink opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        <span className="block text-muted">{t('versions.productVerdictsHelp')}</span>
        {sections.map(({ verdict, labels }) => (
          <span key={verdict} className="block">
            <span className={`block font-semibold ${TONES[verdict]}`}>{t(`lab.verdict.${verdict}`)}</span>
            {labels.map((label) => (
              <span key={label} className="block break-words">
                {label}
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
