import { formatDate } from '@/shared/format/format-date';
import type { CookLogDetails, MatchupDetails } from '@mangia/contracts/lab';

export const cookName = (log: CookLogDetails | undefined): string => (log ? `${formatDate(log.cookedAt)} · ${log.versionName}` : '?');

export type MatchupOutcome = { isDraw: true; a: string; b: string } | { isDraw: false; winner: string; loser: string };

export function describeMatchup(matchup: MatchupDetails, logsById: ReadonlyMap<number, CookLogDetails>): MatchupOutcome {
  const a = cookName(logsById.get(matchup.cookLogAId));
  const b = cookName(logsById.get(matchup.cookLogBId));
  if (matchup.winner === 'draw') return { isDraw: true, a, b };
  return matchup.winner === 'a' ? { isDraw: false, winner: a, loser: b } : { isDraw: false, winner: b, loser: a };
}
