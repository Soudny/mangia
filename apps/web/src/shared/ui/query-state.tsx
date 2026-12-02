import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useT } from '../i18n/use-i18n';
import { ErrorAlert } from './error-alert';
import { Spinner } from './spinner';

type Props<T> = { query: UseQueryResult<T>; children: (data: T) => ReactNode };

export function QueryState<T>({ query, children }: Props<T>) {
  const t = useT();
  if (query.isPending) return <Spinner label={t('common.loading')} />;
  if (query.isError) return <ErrorAlert error={query.error} />;
  return children(query.data);
}
