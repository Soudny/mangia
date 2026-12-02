import type { ReactNode } from 'react';
import { formatDate } from '@/shared/format/format-date';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { Stars } from './stars';

type Props = { log: CookLogDetails; shouldShowDish?: boolean; actions?: ReactNode };

export function CookLogItem({ log, shouldShowDish = false, actions }: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {shouldShowDish ? <span className="font-semibold">{log.dishName}</span> : null}
          <span className="num text-muted">{formatDate(log.cookedAt)}</span>
          <span className="text-sm text-muted">· {log.versionName}</span>
          <Stars rating={log.rating} />
        </div>
        {log.choices.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {log.choices.map((choice) => (
              <span key={choice.slotName} className="chip">
                {choice.slotName}: {choice.ref.name}
              </span>
            ))}
          </div>
        )}
        {log.notes ? <p className="mt-1 whitespace-pre-line text-sm">{log.notes}</p> : null}
      </div>
      {actions}
    </div>
  );
}
