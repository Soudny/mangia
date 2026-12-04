import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import type { RecipeTiming } from '@mangia/contracts/dishes';

type Props = { timing: RecipeTiming };

/**
 * When to start a recipe that is not made all at once, and what of its own makes it so: its waits and make-ahead.
 * Its slow components say how far ahead they start where they are listed to prepare ahead.
 */
export function PlanAheadCard({ timing }: Props) {
  const t = useT();
  const text = useTimingText();
  const start = text.startAhead(timing.leadMinutes);
  if (!start) return null;
  return (
    <section className="rounded-md border border-basil/40 bg-basil-soft/40 p-4" aria-label={t('timing.planAhead')}>
      <h3 className="font-semibold">
        {t('timing.planAhead')}: {start}
      </h3>
      <p className="text-sm text-muted">{t('timing.planAheadHelp')}</p>
      <ul className="mt-2 space-y-1 text-sm empty:hidden">
        {timing.waitMinutes > 0 ? <li>{t('timing.waits', { duration: text.duration(timing.waitMinutes) })}</li> : null}
        {timing.makeAheadMinutes ? <li>{t('timing.makeAheadOf', { duration: text.duration(timing.makeAheadMinutes) })}</li> : null}
      </ul>
    </section>
  );
}
