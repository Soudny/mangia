import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';

type Props = { refTo: NamedRef };

/** A homemade component links to its recipe further down the page; an ingredient is just named. */
export function SharedRefName({ refTo }: Props) {
  const t = useT();
  if (refTo.type === 'ingredient') return <span>{refTo.name}</span>;
  return (
    <a href={`#component-${String(refTo.id)}`} className="font-semibold text-basil hover:underline">
      {refTo.name} <span className="text-xs font-normal text-muted">({t('sharedRecipe.seeBelow')})</span>
    </a>
  );
}
