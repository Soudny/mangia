import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookLogDetails, MatchupDetails } from '@mangia/contracts/lab';
import { useDeleteMatchup } from '../api/use-delete-matchup';
import { MatchupItem } from '../components/matchup-item';
import { describeMatchup } from '../model/describe-matchup';

type Props = { matchups: MatchupDetails[]; cookLogs: CookLogDetails[] };

export function MatchupList({ matchups, cookLogs }: Props) {
  const t = useT();
  const deleteMatchup = useDeleteMatchup();
  if (matchups.length === 0) return <p className="text-sm text-muted">{t('lab.noMatchups')}</p>;
  const logsById = new Map(cookLogs.map((log) => [log.id, log]));
  return (
    <>
      <ErrorAlert error={deleteMatchup.error} />
      <ul className="card divide-y divide-line">
        {matchups.map((matchup) => (
          <MatchupItem
            key={matchup.id}
            matchup={matchup}
            outcome={describeMatchup(matchup, logsById)}
            actions={
              <ConfirmButton
                className="btn-ghost px-2 py-1 text-sm text-danger"
                onConfirm={() => {
                  deleteMatchup.mutate(matchup.id);
                }}
              >
                {t('common.delete')}
              </ConfirmButton>
            }
          />
        ))}
      </ul>
    </>
  );
}
