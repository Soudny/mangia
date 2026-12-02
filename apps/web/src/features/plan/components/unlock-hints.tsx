import { useT } from '@/shared/i18n/use-i18n';
import type { UnlockHint } from '@mangia/contracts/plan';
import { joinNames } from '../model/shopping-result-view';

type Props = { hints: readonly UnlockHint[] };

export function UnlockHints({ hints }: Props) {
  const t = useT();
  return (
    <section className="rounded-md border border-basil/30 bg-basil-soft p-4">
      <h2 className="mb-2 text-sm font-semibold">{t('cook.hints')}</h2>
      <ul className="space-y-1 text-sm">
        {hints.map((hint) => (
          <li key={hint.ingredient.id}>{t('cook.hint', { ingredient: hint.ingredient.name, dishes: joinNames(hint.unlocks) })}</li>
        ))}
      </ul>
    </section>
  );
}
