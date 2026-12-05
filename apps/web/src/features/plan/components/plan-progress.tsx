import { useT } from '@/shared/i18n/use-i18n';

type Props = { done: number; total: number };

/** How much of a plan's timeline, shopping included, is ticked off. */
export function PlanProgress({ done, total }: Props) {
  const t = useT();
  if (total === 0) return null;
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <progress
        className="h-1.5 w-24 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-basil [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-basil"
        value={done}
        max={total}
        aria-label={t('shop.progress', { done, total })}
      />
      <span className="num">{t('shop.progress', { done, total })}</span>
    </div>
  );
}
