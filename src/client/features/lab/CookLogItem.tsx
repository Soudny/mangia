import type { ReactNode } from 'react';
import type { CookLog } from '../../../shared/lab';
import { formatDate } from '../../lib/format';
import { Stars } from './Stars';

export function CookLogItem({ log, showDish, actions }: { log: CookLog; showDish?: boolean; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {showDish && <span className="font-medium">{log.dishName}</span>}
          <span className="num text-ink-soft">{formatDate(log.cookedAt)}</span>
          <span className="text-sm text-ink-soft">· {log.versionName}</span>
          <Stars rating={log.rating} />
        </div>
        {log.choices.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {log.choices.map((c) => (
              <span key={c.slotName} className="chip">
                {c.slotName}: {c.ref.name}
              </span>
            ))}
          </div>
        )}
        {log.notes && <p className="mt-1 whitespace-pre-line text-sm">{log.notes}</p>}
      </div>
      {actions}
    </div>
  );
}
