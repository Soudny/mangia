import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useCookLogs } from '../api/use-cook-logs';
import { RecentCookList } from '../components/recent-cook-list';
import { CookLogPanel } from './cook-log-panel';

const RECENT_LIMIT = 30;

export function LabPage() {
  const t = useT();
  const recent = useCookLogs(RECENT_LIMIT);
  const [isLogging, setIsLogging] = useState(false);
  return (
    <div className="max-w-3xl">
      <PageHeader title={t('lab.title')}>
        {!isLogging && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setIsLogging(true);
            }}
          >
            {t('lab.logCook')}
          </button>
        )}
      </PageHeader>
      <p className="mb-6 text-muted">{t('lab.intro')}</p>
      {isLogging ? (
        <div className="mb-8">
          <CookLogPanel />
        </div>
      ) : null}
      <h2 className="mb-3 font-semibold">{t('lab.recent')}</h2>
      <QueryState query={recent}>{(cookLogs) => <RecentCookList cookLogs={cookLogs} />}</QueryState>
    </div>
  );
}
