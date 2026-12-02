import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { CookLogItem } from './cook-log-item';

type Props = { cookLogs: CookLogDetails[] };

export function RecentCookList({ cookLogs }: Props) {
  const t = useT();
  if (cookLogs.length === 0) return <EmptyState>{t('lab.empty')}</EmptyState>;
  return (
    <ul className="card divide-y divide-line">
      {cookLogs.map((log) => (
        <li key={log.id} className="px-4 py-3">
          <CookLogItem
            log={log}
            shouldShowDish
            actions={
              <Link to={`/lab/${String(log.dishId)}`} className="text-sm text-basil hover:underline">
                {t('lab.openLab')}
              </Link>
            }
          />
        </li>
      ))}
    </ul>
  );
}
