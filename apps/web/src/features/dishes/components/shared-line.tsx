import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import { LineAmount } from './line-amount';
import { SharedRefName } from './shared-ref-name';

type Props = { line: LineView };

/** One ingredient line of a shared recipe, read-only: amount, what, and for a choice, its options. */
export function SharedLine({ line }: Props) {
  const t = useT();
  return (
    <li className="border-b border-line py-2 last:border-b-0">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <LineAmount quantity={line.quantity} unit={line.unit} />
        {line.kind === 'item' ? <SharedRefName refTo={line.ref} /> : <span className="font-semibold">{line.slotName}:</span>}
      </p>
      {line.kind === 'slot' ? (
        <ul className="mt-1 space-y-0.5 text-sm text-muted">
          <li className="text-xs">{t('sharedRecipe.choice')}</li>
          {line.options.map((option) => (
            <li key={`${option.ref.type}-${String(option.ref.id)}`}>
              <SharedRefName refTo={option.ref} /> · {t(`tiers.${option.tier}`)}
              {option.note ? ` · ${option.note}` : null}
            </li>
          ))}
        </ul>
      ) : null}
      {line.note ? <p className="text-xs text-muted">{line.note}</p> : null}
    </li>
  );
}
