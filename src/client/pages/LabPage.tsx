import { useState } from 'react';
import { Link } from 'react-router';
import { useRecentCookLogs } from '../features/lab/api';
import { CookLogForm } from '../features/lab/CookLogForm';
import { CookLogItem } from '../features/lab/CookLogItem';
import { useT } from '../i18n/i18n';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

export function LabPage() {
  const t = useT();
  const recent = useRecentCookLogs();
  const [logging, setLogging] = useState(false);
  return (
    <div className="max-w-3xl">
      <PageHeader title={t('lab.title')}>
        {!logging && (
          <button type="button" className="btn-primary" onClick={() => setLogging(true)}>
            {t('lab.logCook')}
          </button>
        )}
      </PageHeader>
      <p className="mb-6 text-ink-soft">{t('lab.intro')}</p>
      {logging && (
        <div className="mb-8">
          <CookLogForm />
        </div>
      )}
      <h2 className="mb-3 font-semibold">{t('lab.recent')}</h2>
      {recent.isPending ? (
        <Spinner />
      ) : recent.isError ? (
        <Alert>{t('common.somethingWrong')}</Alert>
      ) : recent.data.length === 0 ? (
        <EmptyState>{t('lab.empty')}</EmptyState>
      ) : (
        <ul className="card divide-y divide-line">
          {recent.data.map((log) => (
            <li key={log.id} className="px-4 py-3">
              <CookLogItem
                log={log}
                showDish
                actions={
                  <Link to={`/lab/${log.dishId}`} className="text-sm text-accent hover:underline">
                    {t('lab.openLab')}
                  </Link>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
