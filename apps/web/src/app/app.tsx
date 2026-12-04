import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { I18nProvider } from '@/shared/i18n/i18n-provider';
import { queryClient } from './query-client';
import { RefetchOnLangChange } from './refetch-on-lang-change';
import { router } from './router';

export function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <RefetchOnLangChange />
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>
  );
}
