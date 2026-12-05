import { useId, type ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { Change } from '../model/version-diff';

type Props = {
  change: Exclude<Change, 'same'>;
  /** What the tooltip says: the change, and what the original has. */
  tooltip: ReactNode;
  children: ReactNode;
};

const STYLES: Record<Props['change'], string> = {
  added: 'border-basil bg-basil-soft/70',
  changed: 'border-tag bg-tag/15',
  removed: 'border-danger/60',
};

/**
 * Highlights a line or step of a variation that differs from the version it was copied from. Hovering it shows what
 * the original has; so does focusing or tapping its tag, for keyboards and phones.
 */
export function ChangeMark({ change, tooltip, children }: Props) {
  const t = useT();
  const id = useId();
  return (
    <div className={`group relative -ml-3 rounded-sm border-l-4 py-0.5 pr-16 pl-2 ${STYLES[change]}`}>
      <div className={change === 'removed' ? 'text-muted line-through' : undefined}>{children}</div>
      <button
        type="button"
        aria-describedby={id}
        className="absolute top-1 right-1 rounded-sm px-1 text-[10px] font-semibold tracking-wide text-muted uppercase hover:text-ink focus-visible:outline-2 focus-visible:outline-basil"
      >
        {t(`versionDiff.${change}`)}
      </button>
      <div
        id={id}
        role="tooltip"
        className="invisible absolute top-full left-2 z-30 mt-1 w-max max-w-[min(20rem,80vw)] rounded-md border border-line bg-surface p-2 text-xs text-ink no-underline opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {tooltip}
      </div>
    </div>
  );
}
