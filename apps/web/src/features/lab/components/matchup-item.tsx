import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { MatchupDetails } from '@mangia/contracts/lab';
import type { MatchupOutcome } from '../model/describe-matchup';

type Props = { matchup: MatchupDetails; outcome: MatchupOutcome; actions: ReactNode };

export function MatchupItem({ matchup, outcome, actions }: Props) {
  const t = useT();
  const text = outcome.isDraw
    ? t('lab.drew', { a: outcome.a, b: outcome.b })
    : t('lab.beat', { winner: outcome.winner, loser: outcome.loser });
  return (
    <li className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
      <div>
        <div className="text-sm font-semibold">{text}</div>
        {matchup.criteria.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {matchup.criteria.map((criterion) => (
              <span key={criterion} className="chip">
                {t(`criteria.${criterion}`)}
              </span>
            ))}
          </div>
        )}
        {matchup.notes ? <p className="mt-1 text-sm">{matchup.notes}</p> : null}
      </div>
      {actions}
    </li>
  );
}
