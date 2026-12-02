import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { useDeleteCookLog } from '../api/use-delete-cook-log';
import { CookLogItem } from '../components/cook-log-item';

type Props = { cookLogs: CookLogDetails[] };

export function DishCookList({ cookLogs }: Props) {
  const t = useT();
  const deleteCookLog = useDeleteCookLog();
  if (cookLogs.length === 0) return <EmptyState>{t('lab.noCooks')}</EmptyState>;
  return (
    <>
      <ErrorAlert error={deleteCookLog.error} />
      <ul className="card divide-y divide-line">
        {cookLogs.map((log) => (
          <li key={log.id} className="px-4 py-3">
            <CookLogItem
              log={log}
              actions={
                <ConfirmButton
                  className="btn-ghost px-2 py-1 text-sm text-danger"
                  onConfirm={() => {
                    deleteCookLog.mutate(log.id);
                  }}
                >
                  {t('common.delete')}
                </ConfirmButton>
              }
            />
          </li>
        ))}
      </ul>
    </>
  );
}
